"use client";
import { useState } from "react";

/** A picture for a magazine item. Shown only once it has loaded; if it fails, nothing is rendered (no box, no gap). */
export default function MagThumb({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <div className="np-thumb">
      <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
    </div>
  );
}
