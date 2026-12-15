"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { StepId } from "@/data/build";
import { rafThrottle } from "@/lib/dom";

/**
 * How I build on wide screens: the canvas pins and each step takes a slice
 * of the scroll. Only when the canvas fits on screen, never with reduced
 * motion. `scrollToStep` scrolls to a step's slice while pinned.
 */
export function useBuildPin({
  sectionRef,
  canvasRef,
  order,
  currentRef,
  select,
}: {
  sectionRef: RefObject<HTMLElement | null>;
  canvasRef: RefObject<HTMLDivElement | null>;
  order: StepId[];
  currentRef: RefObject<StepId>;
  select: (id: StepId) => void;
}) {
  const [pinned, setPinned] = useState(false);
  const state = useRef<{ pinned: boolean; extra: number; stickyTop: number; start: () => number }>({
    pinned: false,
    extra: 0,
    stickyTop: 0,
    start: () => 0,
  });
  const selectRef = useRef(select);
  useEffect(() => {
    selectRef.current = select;
  });

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const wide = matchMedia("(min-width: 1024px)");
    const spacer = document.createElement("div");
    spacer.className = "build-spacer";
    spacer.setAttribute("aria-hidden", "true");
    const s = state.current;
    // Where the canvas sits in normal flow: just above the spacer. Measured live, because
    // sections above (like the pinned Why hire me) can change the page height later.
    s.start = () => spacer.getBoundingClientRect().top + scrollY - canvas.offsetHeight;

    const onScroll = () => {
      if (!s.pinned) return;
      const p = Math.min(1, Math.max(0, (scrollY + s.stickyTop - s.start()) / s.extra));
      canvas.style.setProperty("--build-p", p.toFixed(3));
      const id = order[Math.min(order.length - 1, Math.floor(p * order.length))];
      if (id !== currentRef.current) selectRef.current(id);
    };

    const setup = () => {
      s.pinned = false;
      section.removeAttribute("data-pin");
      setPinned(false);
      spacer.remove();
      if (reduce.matches || !wide.matches || canvas.offsetHeight + 48 > innerHeight) return;
      s.pinned = true;
      s.extra = Math.round(innerHeight * 1.5);
      s.stickyTop = Math.max(24, Math.round((innerHeight - canvas.offsetHeight) / 2));
      section.setAttribute("data-pin", "");
      section.style.setProperty("--build-top", s.stickyTop + "px");
      setPinned(true);
      spacer.style.height = s.extra + "px";
      canvas.after(spacer);
      onScroll();
    };

    const scrolled = rafThrottle(onScroll);
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(setup, 150);
    };
    let alive = true;
    addEventListener("scroll", scrolled, { passive: true });
    addEventListener("resize", onResize);
    reduce.addEventListener("change", setup);
    if (document.fonts) document.fonts.ready.then(() => alive && setup());
    else setup();

    return () => {
      alive = false;
      clearTimeout(timer);
      removeEventListener("scroll", scrolled);
      removeEventListener("resize", onResize);
      reduce.removeEventListener("change", setup);
      s.pinned = false;
      section.removeAttribute("data-pin");
      spacer.remove();
    };
  }, [sectionRef, canvasRef, order, currentRef]);

  const scrollToStep = (id: StepId) => {
    const s = state.current;
    if (!s.pinned) return;
    const i = order.indexOf(id);
    scrollTo({ top: s.start() - s.stickyTop + ((i + 0.5) / order.length) * s.extra, behavior: "smooth" });
  };

  return { pinned, scrollToStep };
}
