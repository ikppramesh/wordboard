"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** A thin bar across the top while a page change is loading. Starts on a click on an internal link (or Back/Forward),
 * finishes when the new page is shown. Transform-only, so it never moves the page. */
export default function TopProgress() {
  const path = usePathname();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const firstRender = useRef(true);

  const finish = useCallback(() => {
    window.clearTimeout(timer.current);
    setDone(true);
    timer.current = window.setTimeout(() => { setBusy(false); setDone(false); }, 250);
  }, []);

  const start = useCallback(() => {
    window.clearTimeout(timer.current);
    setDone(false);
    setBusy(true);
    timer.current = window.setTimeout(finish, 8000); // never stuck if a navigation is cancelled
  }, [finish]);

  // Start on a click on an internal link, and on Back/Forward.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // same page or a #hash
      start();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", start);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", start);
      window.clearTimeout(timer.current);
    };
  }, [start]);

  // The new page is in: finish.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    finish();
  }, [path, finish]);

  return (
    <>
      <div className={`top-progress${busy ? " on" : ""}${done ? " done" : ""}`} aria-hidden="true">
        <span />
      </div>
      <Suspense fallback={null}>
        <SearchChange onChange={finish} />
      </Suspense>
    </>
  );
}

/** Same page, new search string (for example a different magazine month): also finishes the bar. */
function SearchChange({ onChange }: { onChange: () => void }) {
  const search = useSearchParams();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    onChange();
  }, [search, onChange]);
  return null;
}
