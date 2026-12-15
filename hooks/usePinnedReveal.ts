"use client";

import { useEffect, type RefObject } from "react";
import { rafThrottle } from "@/lib/dom";

/**
 * Why hire me: on wide screens the block pins and its items appear one by
 * one as you scroll (at 0%, 22%, 44% and 66% of the pinned distance). The
 * whole stage pins if it fits on screen, otherwise just the grid. Below
 * 1024px, or when it can't pin, each item fades in as it enters. Everything
 * reverses on the way back up. Reduced motion: no animation, no pinning.
 */
export function usePinnedReveal({
  sectionRef,
  stageRef,
  listRef,
}: {
  sectionRef: RefObject<HTMLElement | null>;
  stageRef: RefObject<HTMLElement | null>;
  listRef: RefObject<HTMLOListElement | null>;
}) {
  useEffect(() => {
    const whySec = sectionRef.current;
    const stage = stageRef.current;
    const whyList = listRef.current;
    if (!whySec || !stage || !whyList) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const wide = matchMedia("(min-width: 1024px)");
    const whyItems = [...whyList.children] as HTMLElement[];
    let pinned = false;
    let extra = 0;
    let stickyTop = 0;
    let pinStart = 0;
    let pinEl: HTMLElement | null = null;
    let revealObserver: IntersectionObserver | null = null;
    // Sticky elements only travel inside their parent's content box, so the
    // extra scroll distance comes from a spacer rather than padding.
    const spacer = document.createElement("div");
    spacer.className = "why-spacer";
    spacer.setAttribute("aria-hidden", "true");

    const setItem = (li: HTMLElement, on: boolean) => li.classList.toggle("is-in", on);

    const unpin = () => {
      pinned = false;
      whySec.removeAttribute("data-pin");
      pinEl?.classList.remove("is-pinned");
      pinEl = null;
      spacer.remove();
      whyList.style.removeProperty("--why-p");
    };

    const setup = () => {
      unpin();
      revealObserver?.disconnect();
      revealObserver = null;
      whyItems.forEach((li) => li.classList.remove("is-in", "is-current"));

      if (reduce.matches) {
        whyList.removeAttribute("data-anim");
        return;
      }
      whyList.setAttribute("data-anim", "");

      // Pin the whole stage if it fits on screen; otherwise pin just the grid
      // and let the heading scroll away first (shorter laptop screens).
      const fits = (el: HTMLElement) => el.offsetHeight + 48 <= innerHeight;
      const target = fits(stage) ? stage : fits(whyList) ? whyList : null;
      if (wide.matches && target) {
        pinned = true;
        pinEl = target;
        extra = Math.round(innerHeight * 1.1);
        stickyTop = Math.max(24, Math.round((innerHeight - target.offsetHeight) / 2));
        pinStart = target.getBoundingClientRect().top + scrollY;
        whySec.setAttribute("data-pin", "");
        whySec.style.setProperty("--why-top", stickyTop + "px");
        target.classList.add("is-pinned");
        spacer.style.height = extra + "px";
        target.after(spacer);
      } else {
        // Each item fades in as it enters, and resets when you scroll back above it.
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((e) => {
              if (e.isIntersecting) setItem(e.target as HTMLElement, true);
              else if (e.boundingClientRect.top > 0) setItem(e.target as HTMLElement, false);
            });
          },
          { rootMargin: "0px 0px -12% 0px" }
        );
        whyItems.forEach((li) => io.observe(li));
        revealObserver = io;
      }
    };

    const update = () => {
      if (!pinned) return;
      const travelled = scrollY + stickyTop - pinStart;
      const p = Math.min(1, Math.max(0, travelled / extra));
      whyList.style.setProperty("--why-p", p.toFixed(3));
      let current = -1;
      whyItems.forEach((li, i) => {
        const on = p >= i * 0.22 && travelled >= -1;
        setItem(li, on);
        if (on) current = i;
      });
      whyItems.forEach((li, i) => li.classList.toggle("is-current", i === current && p < 1));
    };

    const onScroll = rafThrottle(update);
    let resizeTimer: ReturnType<typeof setTimeout>;
    const relayout = () => {
      setup();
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
      revealObserver?.disconnect();
      unpin();
      whyList.removeAttribute("data-anim");
      whyItems.forEach((li) => li.classList.remove("is-in", "is-current"));
    };
  }, [sectionRef, stageRef, listRef]);
}
