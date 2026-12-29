"use client";
import { useRef, useState } from "react";
import { deliver } from "./shareCard";

/** Sends the day's photo (logo + three words) to WhatsApp. On a computer WhatsApp opens with the link, and the link shows the picture. */
export default function ShareWhatsApp({ date, words, className = "btn wa-share" }: { date: string; words: string[]; className?: string }) {
  const [label, setLabel] = useState("Share on WhatsApp");
  const photo = useRef<Blob | null>(null);
  const busy = useRef(false);

  async function share() {
    if (busy.current) return;
    busy.current = true;
    const link = `${location.origin}/day/${date}`;
    const text = `📘 Today’s English words · నేటి ఆంగ్ల పదాలు\n${words.map((w, i) => `${["1️⃣", "2️⃣", "3️⃣"][i]} ${w}`).join("\n")}\n\nLearn here: ${link}`;
    const byLink = () => { location.href = `https://wa.me/?text=${encodeURIComponent(text)}`; };
    const name = `word-of-the-day-${date}.jpg`;
    try {
      const phone = window.NBSAndroid?.saveFile || (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [new File(["x"], name, { type: "image/jpeg" })] }));
      if (!phone) { window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener"); return; }
      if (!photo.current) {
        setLabel("Making the photo…");
        const r = await fetch(`/share/${date}-photo.jpg`);
        if (!r.ok) return byLink();
        photo.current = await r.blob();
      }
      if (window.NBSAndroid?.saveFile) await deliver(photo.current, name, "image/jpeg", true, text);
      else await navigator.share({ files: [new File([photo.current], name, { type: "image/jpeg" })], text });
      setLabel("Share on WhatsApp");
    } catch (e) {
      const why = (e as DOMException)?.name;
      if (why === "AbortError") setLabel("Share on WhatsApp"); // the user closed the sheet
      else if (why === "NotAllowedError" && photo.current) setLabel("Photo ready: tap again"); // a slow download used up the tap
      else byLink();
    } finally {
      busy.current = false;
    }
  }

  return (
    <button type="button" className={className} onClick={share} title="Send today’s words as a photo" aria-label={label}>
      <svg viewBox="0 0 24 24" width="1.25em" height="1.25em" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.500.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.200-.4.700-1.300.1-.2 0-.3 0-.500l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.500.1-.700.300-.3.300-1 .9-1 2.300s1 2.700 1.100 2.900c.1.200 2 3.100 4.900 4.300 1.800.8 2.500.8 3.400.7.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.100-.3-.200-.5-.300z" /></svg>
      <span>{label}</span>
    </button>
  );
}
