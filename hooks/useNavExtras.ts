"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isTyping } from "@/lib/dom";

/** Hint line under the nav: swaps to the hovered link's hint with a short fade. */
export function useNavHint(idle: string) {
  const [hint, setHint] = useState({ text: idle, isHint: false, swap: false });
  const textRef = useRef(idle);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const set = useCallback((text: string, isHint: boolean) => {
    if (textRef.current === text) return;
    setHint((h) => ({ ...h, swap: true }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      textRef.current = text;
      setHint({ text, isHint, swap: false });
    }, 120);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { hint, show: (text: string) => set(text, true), reset: () => set(idle, false) };
}

/** Keyboard: 1-7 jump to a section, ? toggles the shortcut list, Esc closes it. */
export function useShortcuts(sectionIds: string[], jump: (hash: string) => void) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(false);

  useEffect(() => {
    const toggle = (show: boolean) => {
      openRef.current = show;
      setSheetOpen(show);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "?") {
        e.preventDefault();
        toggle(!openRef.current);
        return;
      }
      if (e.key === "Escape" && openRef.current) {
        toggle(false);
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= sectionIds.length) {
        e.preventDefault();
        toggle(false);
        jump("#" + sectionIds[n - 1]);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (openRef.current && !sheetRef.current?.contains(e.target as Node)) toggle(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [sectionIds, jump]);

  return { sheetOpen, sheetRef };
}

/** Local time in Batangas, refreshed every 30 seconds. Null until mounted. */
export function useLocalTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export const manilaTime = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Manila",
});
