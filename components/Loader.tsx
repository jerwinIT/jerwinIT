"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { sections } from "@/data/site";

/* How long the intro stays up at the least, and at the most. */
const MIN_MS = 2300;
const MAX_MS = 5000;
/* How long the exit (wireframe fades, hero settles in) takes. */
const EXIT_MS = 800;

/* ---------- Wireframe of the page, drawn while the "build" runs ----------
   Measured from the real layout behind the loader (the sidebar, top bar and
   hero are already laid out, only hidden), so the wireframe matches it at
   any screen size and turns into it exactly. Each mark is a selector and how
   to draw what it matches. A block is drawn once the scan line (at y =
   progress) passes its top edge.
   kind: t = text line, b = box, a = accent (buttons, numbers), r = rule
   how: box (the element's box, the default), lines (one bar per line of
   text), top (a rule along its top edge) */
type Kind = "t" | "b" | "a" | "r";
type Mark = [sel: string, kind: Kind, how?: "box" | "lines" | "top"];

const marks: Mark[] = [
  // sidebar (desktop) or top bar (phone)
  [".pv-brand", "b"],
  [".pv-top__where", "t", "lines"],
  [".pv-menu", "b"],
  [".pv-progress__count", "t", "lines"],
  [".pv-progress__track", "r"],
  [".pv-nav li a", "t", "lines"],
  [".pv-hint span", "t", "lines"],
  [".pv-social a", "b"],
  [".np-k", "b"], // search button
  // hero
  [".hc__name", "b"],
  [".hc__portrait", "b"],
  [".hc__tagline", "t", "lines"],
  [".hx__actions .btn:not(.btn--quiet)", "a"],
  [".hx__actions .btn--quiet", "b"],
  [".hc__meta dt", "t", "lines"],
  [".hc__meta dd", "t", "lines"],
  [".hc__sub", "t", "lines"],
  [".pv-hero .hx__stats", "r", "top"],
  [".hx__stats strong", "a", "lines"],
  [".hx__stats span", "t", "lines"],
];

type Block = { x: number; y: number; w: number; h: number; k: Kind };

/* The loader holds some parts of the page lowered (translate) so they can
   settle in on exit: measure them where they will end up. */
const lift = (el: Element) => {
  let dx = 0;
  let dy = 0;
  for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) {
    const t = getComputedStyle(n).translate;
    if (t && t !== "none") {
      const [x = "0", y = "0"] = t.split(" ");
      dx += parseFloat(x) || 0;
      dy += parseFloat(y) || 0;
    }
  }
  return [dx, dy];
};

/* One rect per line of text: the inline boxes of a line, joined. */
const lineRects = (el: Element) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1).sort((a, b) => a.top - b.top);
  const lines: { l: number; t: number; r: number; b: number }[] = [];
  for (const r of rects) {
    const last = lines[lines.length - 1];
    const mid = r.top + r.height / 2;
    if (last && mid > last.t && mid < last.b) {
      last.l = Math.min(last.l, r.left);
      last.r = Math.max(last.r, r.right);
    } else lines.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
  }
  return lines;
};

function measure(): Block[] {
  const vw = innerWidth;
  const vh = innerHeight;
  const out: Block[] = [];
  const add = (x: number, y: number, w: number, h: number, k: Kind) => {
    if (w < 2 || y > vh || y + h < 0 || x > vw || x + w < 0) return;
    out.push({ x, y, w, h, k });
  };
  for (const [sel, k, how = "box"] of marks) {
    for (const el of document.querySelectorAll(sel)) {
      if (el.closest(".ld")) continue;
      // skip what is not on screen: the closed drawer, hidden labels
      if (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true })) continue;
      const [dx, dy] = lift(el);
      if (how === "lines") {
        for (const r of lineRects(el)) {
          // a text bar is a little shorter than its line, centred on it
          const h = (r.b - r.t) * 0.62;
          add(r.l - dx, r.t - dy + (r.b - r.t - h) / 2, r.r - r.l, h, k);
        }
      } else {
        const r = el.getBoundingClientRect();
        if (how === "top") add(r.left - dx, r.top - dy, r.width, 1, k);
        else add(r.left - dx, r.top - dy, r.width, r.height, k);
      }
    }
  }
  return out;
}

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
  const [blocks, setBlocks] = useState<Block[]>([]);
  const progressRef = useRef(0);

  // after a re-measure (resize, late font swap), redraw what the scan has passed
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    for (const b of root.getElementsByClassName("ldw__b") as HTMLCollectionOf<HTMLElement>)
      if (progressRef.current >= Number(b.dataset.y)) b.classList.add("is-on");
  }, [blocks]);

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
    // live: the wireframe is measured from the page now, and again if the layout changes
    const blocks = root.getElementsByClassName("ldw__b") as HTMLCollectionOf<HTMLElement>;
    setBlocks(measure());
    let measureRaf = 0;
    const remeasure = () => {
      cancelAnimationFrame(measureRaf);
      measureRaf = requestAnimationFrame(() => setBlocks(measure()));
    };
    addEventListener("resize", remeasure);
    document.fonts?.ready.then(remeasure);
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
      progressRef.current = n;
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
      cancelAnimationFrame(measureRaf);
      removeEventListener("resize", remeasure);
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
      <div className="ldw">
        {blocks.map((b, i) => (
          <i
            key={i}
            className={`ldw__b ldw__b--${b.k}`}
            data-y={((b.y / innerHeight) * 100).toFixed(2)}
            style={{ left: b.x, top: b.y, width: b.w, height: b.h }}
          ></i>
        ))}
      </div>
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
