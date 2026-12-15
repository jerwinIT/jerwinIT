"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/**
 * Slide-in section drawer on small screens. While open: the profile and
 * the main content are inert, the page doesn't scroll, focus moves into
 * the drawer, and Escape or the scrim closes it.
 */
export function useDrawer({
  drawerRef,
  menuRef,
  profileRef,
}: {
  drawerRef: RefObject<HTMLElement | null>;
  menuRef: RefObject<HTMLButtonElement | null>;
  profileRef: RefObject<HTMLElement | null>;
}) {
  const [open, setOpenState] = useState(false);
  const openRef = useRef(false);
  const returnFocus = useRef(true);
  const applied = useRef(false);

  const setOpen = useCallback((next: boolean, { returnFocus: back = true } = {}) => {
    returnFocus.current = back;
    openRef.current = next;
    setOpenState(next);
  }, []);

  // Apply the side effects once React has painted the new state.
  useEffect(() => {
    // only react to real changes (not the first render, nor a Strict Mode re-run)
    if (applied.current === open) return;
    applied.current = open;
    const outside = [profileRef.current, document.getElementById("main")];
    outside.forEach((el) => el && (el.inert = open));
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) {
      const drawer = drawerRef.current;
      const target =
        drawer?.querySelector<HTMLElement>("a[aria-current]") ?? drawer?.querySelector<HTMLElement>("a");
      target?.focus();
    } else if (returnFocus.current) {
      menuRef.current?.focus();
    }
  }, [open, drawerRef, menuRef, profileRef]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && openRef.current) setOpen(false);
    };
    // leaving the small layout with the drawer open: reset everything
    const small = matchMedia("(max-width: 1023px)");
    const onChange = () => {
      if (!small.matches && openRef.current) setOpen(false, { returnFocus: false });
    };
    document.addEventListener("keydown", onKey);
    small.addEventListener("change", onChange);
    return () => {
      document.removeEventListener("keydown", onKey);
      small.removeEventListener("change", onChange);
    };
  }, [setOpen]);

  return { open, setOpen };
}
