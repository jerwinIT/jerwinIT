"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** false in the static HTML and during hydration, true once running in the browser. */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false
  );
}
