"use client";

import { useEffect, type RefObject } from "react";
import { rafThrottle } from "@/lib/dom";

const NODE = 11; // distance from the top of a role to the centre of its node

type CountEl = HTMLElement & { _raf?: number };

/**
 * Experience: roles reveal with a stagger, a teal line fills the rail up to
 * 55% of the screen, nodes it passes are "reached" (the last one "active"),
 * and each role's number counts up when reached. All of it reverses on the
 * way back up. Reduced motion: everything visible, numbers at full value.
 */
export function useTimelineProgress(timelineRef: RefObject<HTMLOListElement | null>) {
  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;
    const roles = [...timeline.querySelectorAll<HTMLElement>(".tl")];
    if (!roles.length) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    timeline.setAttribute("data-live", "");

    // Each role's number counts up when the line reaches it, and resets on the way back.
    const countUp = (role: HTMLElement, on: boolean) => {
      const el = role.querySelector<CountEl>("[data-count-to]");
      if (!el) return;
      const to = Number(el.dataset.countTo);
      cancelAnimationFrame(el._raf ?? 0);
      if (!on) {
        if (!reduce.matches) el.textContent = "0";
        return;
      }
      if (reduce.matches) {
        el.textContent = String(to);
        return;
      }
      const start = performance.now();
      const dur = 900;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / dur);
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - t, 3))));
        if (t < 1) el._raf = requestAnimationFrame(step);
      };
      el._raf = requestAnimationFrame(step);
    };

    const setMotion = () => {
      if (reduce.matches) timeline.removeAttribute("data-anim");
      else timeline.setAttribute("data-anim", "");
      // numbers wait at 0 until the line reaches their role (full values with reduced motion)
      roles.forEach((role) => {
        const el = role.querySelector<HTMLElement>("[data-count-to]");
        if (el && !role.classList.contains("is-reached"))
          el.textContent = reduce.matches ? el.dataset.countTo ?? "" : "0";
      });
    };

    const update = () => {
      const focus = innerHeight * 0.55;
      const box = timeline.getBoundingClientRect();
      const first = roles[0].getBoundingClientRect().top + NODE;
      const last = roles[roles.length - 1].getBoundingClientRect().top + NODE;
      const reach = Math.min(last, Math.max(first, focus));
      timeline.style.setProperty("--tl-top", first - box.top + "px");
      timeline.style.setProperty("--tl-h", reach - first + "px");
      let active = -1;
      roles.forEach((role, i) => {
        const top = role.getBoundingClientRect().top + NODE;
        const reached = top <= focus;
        // reveal a little before the line arrives so reading never waits on it
        role.classList.toggle("is-in", top <= innerHeight * 0.7);
        if (reached !== role.classList.contains("is-reached")) countUp(role, reached);
        role.classList.toggle("is-reached", reached);
        if (reached) active = i;
      });
      roles.forEach((role, i) => role.classList.toggle("is-active", i === active));
    };

    const onScroll = rafThrottle(update);
    let resizeTimer: ReturnType<typeof setTimeout>;
    const relayout = () => {
      setMotion();
      update();
    };
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(relayout, 150);
    };
    let alive = true;

    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    reduce.addEventListener("change", relayout);
    document.fonts?.ready.then(() => alive && relayout());
    relayout();

    return () => {
      alive = false;
      clearTimeout(resizeTimer);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
      reduce.removeEventListener("change", relayout);
      timeline.removeAttribute("data-live");
      timeline.removeAttribute("data-anim");
      roles.forEach((role) => {
        const el = role.querySelector<CountEl>("[data-count-to]");
        if (el) {
          cancelAnimationFrame(el._raf ?? 0);
          el.textContent = el.dataset.countTo ?? "";
        }
        role.classList.remove("is-in", "is-reached", "is-active");
      });
    };
  }, [timelineRef]);
}
