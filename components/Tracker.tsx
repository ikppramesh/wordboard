"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

let trackedOnce = false; // the first page of a visit carries the referrer; later in-app moves are "internal"

/** Sends one page view per navigation. Skips admin pages and visitors with Do Not Track on. */
export default function Tracker() {
  const path = usePathname();
  useEffect(() => {
    if (!path || /^\/(admin|control-center|teacher)/.test(path) || navigator.doNotTrack === "1") return;
    const ref = trackedOnce ? "__internal__" : document.referrer;
    trackedOnce = true;
    const body = JSON.stringify({ path, ref, vid: visitorId() });
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" })))
      fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
  }, [path]);
  return null;
}

/** A random id kept only in this browser (localStorage). It is not linked to a person. */
function visitorId(): string {
  try {
    let id = localStorage.getItem("nbs-vid");
    if (!id || !/^[\w-]{8,64}$/.test(id)) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      localStorage.setItem("nbs-vid", id);
    }
    return id;
  } catch {
    return "anon" + Math.random().toString(36).slice(2, 12);
  }
}
