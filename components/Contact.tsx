"use client";
import { useEffect, useState } from "react";
import { CONTACT } from "@/lib/dates";

export const APK_URL = "/download/neti-bala-siksha.apk";

/* Brand icons (inline SVG, so no image files or extra requests). */
const ICON: Record<string, React.ReactNode> = {
  wa: "💬",
  fb: <svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M16 8.05C16 3.6 12.42 0 8 0S0 3.6 0 8.05c0 4.02 2.93 7.35 6.75 7.95v-5.63H4.72V8.05h2.03V6.28c0-2.02 1.19-3.13 3.02-3.13.88 0 1.79.16 1.79.16v1.98h-1.01c-.99 0-1.3.62-1.3 1.26v1.5h2.22l-.35 2.33H9.25V16C13.07 15.4 16 12.07 16 8.05z" /></svg>,
  ig: <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1.2" fill="currentColor" stroke="none" /></svg>,
  yt: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="#ff0000" /><path d="M10 9.2v5.6l4.8-2.8z" fill="#fff" /></svg>,
};

/** Email + social buttons + Android app download. Empty links are hidden; the download is hidden inside the app. */
export default function Contact({ compact = false, qr = false }: { compact?: boolean; qr?: boolean }) {
  const [inApp, setInApp] = useState(false);
  useEffect(() => setInApp(/NetiBalaSikshaApp/.test(navigator.userAgent)), []);
  const links = [
    CONTACT.whatsapp && { href: `https://wa.me/${CONTACT.whatsapp}`, label: "WhatsApp", icon: ICON.wa, cls: "wa" },
    CONTACT.instagram && { href: CONTACT.instagram, label: "Instagram", icon: ICON.ig, cls: "ig" },
    CONTACT.youtube && { href: CONTACT.youtube, label: "YouTube", icon: ICON.yt, cls: "yt" },
    CONTACT.facebook && { href: CONTACT.facebook, label: "Facebook", icon: ICON.fb, cls: "fb" },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode; cls: string }[];
  return (
    <div className={`contact ${compact ? "compact" : ""}`}>
      <a className="mail" href={`mailto:${CONTACT.email}`} title="Email us">
        <span className="ci">✉️</span>
        <span className="ct">{CONTACT.email}</span>
      </a>
      {links.map((l) => (
        <a key={l.label} className={`soc ${l.cls}`} href={l.href} target="_blank" rel="noreferrer" title={l.label} aria-label={l.label}>
          {l.icon}
        </a>
      ))}
      {!inApp && (<span className="apk-group">
        <a className="apk" href={APK_URL} download="neti-bala-siksha.apk" title="Download the Android app (APK)">
          <span className="ai">🤖</span>
          <span><b>Android app</b><small>Download APK</small></span>
        </a>
      {qr && (
        <a className="apk-qr" href={APK_URL} download="neti-bala-siksha.apk" title="Scan with your phone to download the Android app">
          <img src="/apk-qr.svg" alt="QR code to download the Android app" width={64} height={64} loading="lazy" />
          <small>Scan to get app</small>
        </a>
      )}
      </span>)}
    </div>
  );
}
