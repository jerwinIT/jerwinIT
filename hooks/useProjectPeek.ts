"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Projects hover preview (hover-capable screens 1024px and up): rows without
 * their own diagram show their case study's main screen beside them.
 * Returns the preview container (to portal into) and the row index shown.
 */
export function useProjectPeek(listRef: RefObject<HTMLOListElement | null>) {
  const [peek, setPeek] = useState<HTMLDivElement | null>(null);
  const [row, setRow] = useState<number | null>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const canPeek = matchMedia("(hover: hover) and (min-width: 1024px)");
    const el = document.createElement("div");
    el.className = "plist-peek";
    el.setAttribute("aria-hidden", "true");
    list.append(el);
    setPeek(el);

    const rows = [...list.querySelectorAll<HTMLElement>(".plist__item:not(.plist__item--feature)")];
    const indexOf = (r: HTMLElement) => Number(r.querySelector<HTMLElement>("[data-project]")?.dataset.project);
    let current: HTMLElement | null = null;

    const show = (r: HTMLElement) => {
      if (!canPeek.matches) return;
      if (current !== r) {
        setRow(indexOf(r));
        current = r;
      }
      el.style.top = r.offsetTop + 16 + "px";
      el.classList.add("is-on");
    };
    const hide = () => {
      el.classList.remove("is-on");
      current = null;
    };
    const setup = () => {
      if (canPeek.matches) {
        list.setAttribute("data-peek", "");
        rows.forEach((r) => r.setAttribute("data-peek-row", ""));
      } else {
        list.removeAttribute("data-peek");
        rows.forEach((r) => r.removeAttribute("data-peek-row"));
        hide();
      }
    };

    const off: (() => void)[] = [];
    rows.forEach((r) => {
      const enter = () => show(r);
      const out = (e: FocusEvent) => {
        if (!r.contains(e.relatedTarget as Node)) hide();
      };
      r.addEventListener("mouseenter", enter);
      r.addEventListener("focusin", enter);
      r.addEventListener("mouseleave", hide);
      r.addEventListener("focusout", out);
      off.push(() => {
        r.removeEventListener("mouseenter", enter);
        r.removeEventListener("focusin", enter);
        r.removeEventListener("mouseleave", hide);
        r.removeEventListener("focusout", out);
      });
    });
    canPeek.addEventListener("change", setup);
    setup();

    return () => {
      off.forEach((f) => f());
      canPeek.removeEventListener("change", setup);
      list.removeAttribute("data-peek");
      rows.forEach((r) => r.removeAttribute("data-peek-row"));
      el.remove();
      setPeek(null);
    };
  }, [listRef]);

  return { peek, row };
}
