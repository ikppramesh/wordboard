"use client";
import { useEffect, useState } from "react";

/** "👀 Visitors: N" — unique visitors since the site started. */
export default function VisitorCount() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    fetch("/api/visitors").then((r) => r.json()).then((j) => setN(j.visitors)).catch(() => {});
  }, []);
  return (
    <span className="visitor-count" title="Unique visitors since the site started">
      👀 Visitors: <b>{n === null ? "–" : n.toLocaleString("en-IN")}</b>
    </span>
  );
}
