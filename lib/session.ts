import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { pinOk } from "./pin";
import { ADMIN_PIN, ANALYTICS_PIN } from "./store";

/* Teacher session: the PIN is checked once (POST /api/admin/login); after that a signed cookie is sent with every
 * request. The cookie is HttpOnly (scripts cannot read it), Secure (HTTPS only) and SameSite=Lax, and lasts 12 hours.
 * Format: base64url(payload).base64url(HMAC-SHA256). The key comes from SESSION_SECRET (recommended), otherwise
 * it is derived from the teacher PIN, so changing the PIN also signs everyone out. */

export const SESSION_COOKIE = "nbs_admin";
export const SESSION_MAX_AGE_S = 12 * 3600;

function signingKey(): Buffer {
  const secret = process.env.SESSION_SECRET || `pin:${ADMIN_PIN}`;
  return createHash("sha256").update("nbs-session|" + secret).digest();
}

function sign(payload: string): string {
  return createHmac("sha256", signingKey()).update(payload).digest("base64url");
}

/** A new session value, valid for 12 hours. */
export function newSession(now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ exp: now + SESSION_MAX_AGE_S * 1000, n: randomBytes(12).toString("hex") })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function cookieValue(req: Request): string | null {
  const raw = req.headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === SESSION_COOKIE) return v.join("=");
  }
  return null;
}

/** Is this request from a signed-in teacher? Checked on the server, on every admin page and API. */
export function sessionValid(req: Request, now = Date.now()): boolean {
  const c = cookieValue(req);
  if (!c) return false;
  const [payload, sig] = c.split(".");
  if (!payload || !sig) return false;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp: number };
    return typeof exp === "number" && exp > now;
  } catch {
    return false;
  }
}

/** Set-Cookie header for a new session, or for clearing it (logout). */
export function sessionCookie(value: string, maxAge: number): string {
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

/** Teacher tools: a signed-in session, or (for scripts) the teacher PIN in the x-pin header. */
export function teacherAuthed(req: Request): boolean {
  return sessionValid(req) || pinOk(req.headers.get("x-pin"), ADMIN_PIN);
}

/** Analytics: a signed-in session, or the analytics PIN in the x-pin header. */
export function analyticsAuthed(req: Request): boolean {
  return sessionValid(req) || pinOk(req.headers.get("x-pin"), ANALYTICS_PIN);
}
