"use client";

import { useEffect, useState, type RefObject } from "react";
import { rafThrottle } from "@/lib/dom";

/**
 * Index of the section crossing the middle of the screen, and a page
 * progress value written to `--p` on `fillRef` (0 to 1).
 */
export function useScrollSpy(ids: string[], fillRef: RefObject<HTMLElement | null>) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    // The section crossing the middle of the screen is the current one.
    const spy = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setCurrent(ids.indexOf(e.target.id));
        }),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => spy.observe(s));

    // Thin progress line: how far down the page you are.
    const progress = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, scrollY / max) : 0;
      fillRef.current?.style.setProperty("--p", p.toFixed(3));
      // the last section can be too short to reach the middle of the screen
      if (p > 0.995) setCurrent(ids.length - 1);
    };
    const onScroll = rafThrottle(progress);
    addEventListener("scroll", onScroll, { passive: true });
    progress();

    return () => {
      spy.disconnect();
      removeEventListener("scroll", onScroll);
    };
  }, [ids, fillRef]);

  return current;
}
