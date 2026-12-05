import { CONTACT } from "@/lib/dates";

/** Email + social buttons (from the Neti Bala Siksha poster). Empty links are hidden. */
export default function Contact({ compact = false }: { compact?: boolean }) {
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
    </div>
  );
}
