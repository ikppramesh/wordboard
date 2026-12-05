"use client";
import { useEffect, useState } from "react";
import { CONTACT } from "@/lib/dates";

export const APK_URL = "/download/neti-bala-siksha.apk";

/** Email + social buttons + Android app download. Empty links are hidden; the download is hidden inside the app. */
export default function Contact({ compact = false }: { compact?: boolean }) {
  const [inApp, setInApp] = useState(false);
  useEffect(() => setInApp(/NetiBalaSikshaApp/.test(navigator.userAgent)), []);
  const links = [
    CONTACT.whatsapp && { href: `https://wa.me/${CONTACT.whatsapp}`, label: "WhatsApp", icon: "💬", cls: "wa" },
    CONTACT.facebook && { href: CONTACT.facebook, label: "Facebook", icon: "f", cls: "fb" },
    CONTACT.instagram && { href: CONTACT.instagram, label: "Instagram", icon: "◎", cls: "ig" },
  ].filter(Boolean) as { href: string; label: string; icon: string; cls: string }[];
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
      {!inApp && (
        <a className="apk" href={APK_URL} download="neti-bala-siksha.apk" title="Download the Android app (APK)">
          <span className="ai">🤖</span>
          <span><b>Android app</b><small>Download APK</small></span>
        </a>
      )}
    </div>
  );
}
