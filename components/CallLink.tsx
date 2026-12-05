import { CONTACT } from "@/lib/dates";

/** Tap-to-call link: opens the phone's dialer (also from the Android app, which hands tel: links to the phone). */
export default function CallLink() {
  return (
    <a className="call-link" href={`tel:${CONTACT.phone}`} aria-label={`Call ${CONTACT.phoneDisplay}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>
      <span className="call-text">
        <span className="call-label">Contact: <b>{CONTACT.phoneDisplay}</b></span>
        <span className="call-te te">సంప్రదించండి</span>
      </span>
    </a>
  );
}
