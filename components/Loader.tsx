"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";

/* How long the intro stays up at the least, and at the most. */
const MIN_MS = 1100;
const MAX_MS = 4000;
/* How long the exit (panel slides up, hero settles in) takes. */
const EXIT_MS = 900;

/**
 * Intro loader. The inline script in layout.tsx adds "ld-on" to <html> before
 * the first paint on the first visit of a browser session, so the loader covers
 * the page from the start. Without JavaScript, or on later visits in the same
 * session, it never shows. The counter follows real loading (window load and
 * fonts), eased so it never stalls at a number for long.
 */
export default function Loader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    if (!html.classList.contains("ld-on") || !root) {
      setGone(true);
      return;
    }

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minMs = reduce ? 250 : MIN_MS;
    const start = performance.now();
    let loaded = document.readyState === "complete";
    let shown = 0;
    let raf = 0;
    let done = false;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;

    const onLoad = () => {
      // fonts too, so the hero doesn't swap type right after the reveal
      (document.fonts?.ready ?? Promise.resolve()).then(() => (loaded = true));
    };
    if (loaded) onLoad();
    else addEventListener("load", onLoad, { once: true });

    const paint = (n: number) => {
      root.style.setProperty("--ld-p", (n / 100).toFixed(3));
      if (countRef.current) countRef.current.textContent = String(Math.round(n)).padStart(3, "0");
    };

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      try {
        sessionStorage.setItem("jlp-intro", "1");
      } catch {
        /* private mode: the intro just shows again next time */
      }
      html.classList.add("ld-out");
      exitTimer = setTimeout(
        () => {
          html.classList.remove("ld-on", "ld-out");
          setGone(true);
        },
        reduce ? 200 : EXIT_MS
      );
    };

    const tick = (now: number) => {
      const t = now - start;
      const ready = (loaded && t >= minMs) || t >= MAX_MS;
      // creep towards 90 while loading; run to 100 once everything is in
      const target = ready ? 100 : 90 * (1 - Math.exp(-t / 700));
      shown += (target - shown) * (ready ? 0.16 : 0.08);
      if (ready && 100 - shown < 0.6) shown = 100;
      paint(shown);
      if (shown >= 100) {
        root.dataset.state = "done";
        exitTimer = setTimeout(finish, reduce ? 0 : 220);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // animation frames pause in background tabs: never let the intro outstay that
    const safety = setTimeout(() => {
      paint(100);
      finish();
    }, MAX_MS + 600);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(exitTimer);
      clearTimeout(safety);
      removeEventListener("load", onLoad);
    };
  }, []);

  if (gone) return null;

  return (
    <div className="ld" ref={rootRef} aria-hidden="true">
      <div className="ld__inner">
        <span className="ld__mark">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, same as the rest of the site */}
          <img src={site.logo} alt="" width={1536} height={1024} />
        </span>
        <p className="ld__name">
          <span>{site.name}</span>
        </p>
        <p className="ld__role">
          {/* first part only ("Full-stack developer"), so it stays on one line */}
          <span>{site.role.split(",")[0]}</span>
        </p>
        <div className="ld__meter">
          <span className="ld__track">
            <i></i>
          </span>
          <span className="ld__meta">
            <span>Loading portfolio</span>
            <span>
              <span className="ld__count" ref={countRef}>
                000
              </span>
              <span className="ld__pct">%</span>
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
