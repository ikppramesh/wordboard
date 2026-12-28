"use client";
import { useState } from "react";
import { gradeName } from "@/lib/spellbee";

/** Shares a link to one Spell Bee class: the phone's share sheet, or (on computers) copies it. */
export default function ShareLink({ grade, className = "sb-btn share" }: { grade: number; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = `${location.origin}/spell-bee/${grade}`;
    // No "text" here: some apps glue it onto the end of the link, which breaks it.
    const data = { title: `Spell Bee · ${gradeName(grade)}`, url };
    if (navigator.share) {
      try { await navigator.share(data); return; } catch (e) { if ((e as DOMException)?.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      prompt("Copy this link:", url);
    }
  }

  return <button type="button" className={className} onClick={share}>{copied ? "✅ Link copied" : "🔗 Share link"}</button>;
}
