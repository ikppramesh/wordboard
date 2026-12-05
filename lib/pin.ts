import "server-only";
import { timingSafeEqual } from "node:crypto";

/** Checks a PIN on the server. With no PIN set in the environment, nothing matches (fails closed). */
export function pinOk(given: string | null | undefined, expected: string | undefined): boolean {
  if (!expected || !given) return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
