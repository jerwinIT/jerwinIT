"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { sections } from "@/data/site";

/* How long the intro stays up at the least, and at the most. */
const MIN_MS = 2300;
const MAX_MS = 5000;
/* How long the exit (wireframe fades, hero settles in) takes. */
const EXIT_MS = 800;

/* ---------- Wireframe of the hero, drawn while the "build" runs ----------
   Each block is [x, y, w, h, kind]. Positions are in viewport units, so the
   wireframe lines up roughly with the real hero it turns into. A block is
   drawn once the scan line (at y = progress) passes its top edge.
   kind: t = text line, b = box, a = accent (buttons, numbers), r = rule */
type Block = [x: number, y: number, w: number, h: number, kind: "t" | "b" | "a" | "r"];

const desk: Block[] = [
  // margin index: seven section names, then the icon links
  ...sections.map((_, i): Block => [1.4, 38 + i * 3.3, i === 0 ? 7 : 5 + ((i * 3) % 4), 0.8, "t"]),
  [1.4, 88, 1.6, 2.6, "b"], [4, 88, 1.6, 2.6, "b"], [6.6, 88, 1.6, 2.6, "b"],
  [89, 2.4, 8, 4.2, "b"], // search button
  [20, 7, 60, 15, "b"], // the big name
  [37, 21, 26, 57, "b"], // portrait
  [13, 51, 22, 2.8, "t"], [13, 55.5, 24, 2.8, "t"], [13, 60, 17, 2.8, "t"],
  [13, 67, 8.5, 4.8, "a"], [22.5, 67, 6.5, 4.8, "b"],
  [64, 53, 9, 3.6, "b"], [75, 53, 11, 3.6, "b"],
  [64, 60, 23, 1.2, "t"], [64, 63.5, 22, 1.2, "t"], [64, 67, 16, 1.2, "t"],
  [13, 80, 74, 0.15, "r"],
  [13, 83, 4, 4.5, "a"], [38, 83, 5, 4.5, "a"], [63, 83, 3, 4.5, "a"],
  [13, 89.5, 17, 1.2, "t"], [38, 89.5, 15, 1.2, "t"], [63, 89.5, 18, 1.2, "t"],
];

const phone: Block[] = [
  [0, 6.9, 100, 0.12, "r"], // top bar border
  [5, 2.3, 12, 2.6, "b"], [44, 3, 24, 1.1, "t"], [74, 1.5, 21, 4, "b"],
  [6, 10, 88, 6.5, "b"], // name
  [18, 17.5, 64, 32, "b"], // portrait
  [6, 53, 62, 2.6, "t"], [6, 57, 70, 2.6, "t"], [6, 61, 56, 2.6, "t"], [6, 65, 40, 2.6, "t"],
  [6, 71, 42, 5.4, "a"], [52, 71, 42, 5.4, "b"],
  [6, 80, 40, 3.4, "b"], [52, 80, 40, 3.4, "b"],
  [6, 87, 88, 1.2, "t"], [6, 90, 70, 1.2, "t"],
];

/* ---------- Build log: real parts of the site, in the order they load ---------- */
type Step = { at: number; name: string; detail: string };
const steps: Step[] = [
  { at: 3, name: "fonts", detail: "Bricolage Grotesque, JetBrains Mono" },
  { at: 12, name: "layout", detail: "shell, nav, top bar" },
  ...sections.map((s, i) => ({
    at: 20 + Math.round((i * 72) / sections.length),
    name: s.id === "top" ? "hero" : s.id,
    detail: s.hint,
  })),
];

const wire = (blocks: Block[], cls: string) => (
  <div className={`ldw ${cls}`}>
    {blocks.map(([x, y, w, h, k], i) => (
      <i
        key={i}
        className={`ldw__b ldw__b--${k}`}
        data-y={y}
        style={{ "--x": x, "--y": y, "--w": w, "--h": h } as CSSProperties}
      ></i>
    ))}
  </div>
);

/**
 * Intro loader: the site "builds" itself. A wireframe of the hero draws in
 * as a scan line passes, while a build console logs each section of the page
 * and fills a progress bar. The inline script in layout.tsx adds "ld-on" to
 * <html> before the first paint on the first visit of a browser session.
 * Without JavaScript, or on later visits in the same session, it never shows.
 * Progress follows real loading (window load and fonts), eased and held to a
 * short minimum so the sequence can be read.
 */
export default function Loader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(-1); // index of the last step that started
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    if (!html.classList.contains("ld-on") || !root) {
      setGone(true);
      return;
    }

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minMs = reduce ? 400 : MIN_MS;
    const start = performance.now();
    const blocks = [...root.querySelectorAll<HTMLElement>(".ldw__b")];
    let loaded = document.readyState === "complete";
    let shown = 0;
    let lastStep = -1;
    let raf = 0;
    let done = false;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;

    const onLoad = () => {
      // fonts too, so the hero doesn't swap type right after the reveal
      (document.fonts?.ready ?? Promise.resolve()).then(() => (loaded = true));
    };
    if (loaded) onLoad();
    else addEventListener("load", onLoad, { once: true });

    const paint = (n: number, t: number) => {
      root.style.setProperty("--ld-p", (n / 100).toFixed(4));
      if (countRef.current) countRef.current.textContent = String(Math.floor(n)).padStart(3, "0");
      if (timeRef.current) timeRef.current.textContent = (t / 1000).toFixed(2) + "s";
      for (const b of blocks) if (n >= Number(b.dataset.y)) b.classList.add("is-on");
      let s = -1;
      steps.forEach((st, i) => n >= st.at && (s = i));
      if (s !== lastStep) {
        lastStep = s;
        setStep(s);
      }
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

    const complete = (t: number) => {
      paint(100, t);
      setReady(true);
      root.dataset.state = "done";
      exitTimer = setTimeout(finish, reduce ? 150 : 520);
    };

    const tick = (now: number) => {
      const t = now - start;
      const canEnd = (loaded && t >= minMs) || t >= MAX_MS;
      // a steady build towards 92 while loading; run to 100 once everything is in
      const target = canEnd ? 100 : Math.min(92, (t / minMs) * 92);
      shown += (target - shown) * (canEnd ? 0.14 : 0.2);
      if (canEnd && 100 - shown < 0.5) return complete(t);
      paint(shown, t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // animation frames pause in background tabs: never let the intro outstay that
    const safety = setTimeout(() => {
      if (!done && root.dataset.state !== "done") complete(performance.now() - start);
    }, MAX_MS + 600);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(exitTimer);
      clearTimeout(safety);
      removeEventListener("load", onLoad);
    };
  }, []);

  if (gone) return null;

  // the command stays on top; below it the latest lines only, newest at the bottom
  const room = ready ? 5 : 6;
  const firstIndex = Math.max(0, step + 1 - room);
  const visible = steps.slice(firstIndex, step + 1);

  return (
    <div className="ld" ref={rootRef} aria-hidden="true">
      {wire(desk, "ldw--desk")}
      {wire(phone, "ldw--phone")}
      <span className="ld__scan"></span>

      <div className="ld__console">
        <p className="ld__cap">
          <span>
            <b>portfolio</b> / build
          </span>
          <span ref={timeRef}>0.00s</span>
        </p>
        <ol className="ld__log">
          <li className="ld__cmd">
            <span className="ld__prompt">$</span> next build
          </li>
          {visible.map((s, k) => {
            const i = firstIndex + k;
            const isDone = ready || i < step;
            return (
              <li key={s.name} className={isDone ? "is-done" : "is-run"}>
                <span className="ld__st">{isDone ? "✓" : ""}</span>
                <span className="ld__nm">{s.name}</span>
                <span className="ld__dt">{s.detail}</span>
              </li>
            );
          })}
          {ready && (
            <li className="ld__ok">
              <span className="ld__st">→</span>
              <span className="ld__nm">ready</span>
              <span className="ld__dt">opening portfolio</span>
            </li>
          )}
        </ol>
        <div className="ld__foot">
          <span className="ld__track">
            <i></i>
          </span>
          <span className="ld__meta">
            <span>{ready ? "Build complete" : "Building"}</span>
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
