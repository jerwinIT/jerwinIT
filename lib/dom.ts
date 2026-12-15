/* Small browser helpers shared by the client components. */

export const pad2 = (n: number) => String(n).padStart(2, "0");

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)");

/** Copy text to the clipboard; false when the browser refuses. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Read a message to screen readers through the page's live region. */
export function announce(text: string) {
  const el = document.getElementById("pv-announce");
  if (el) el.textContent = text;
}

/** Jump to a section, update the URL and move focus there without a second scroll. */
export function goToSection(hash: string) {
  const el = document.querySelector<HTMLElement>(hash);
  if (!el) return;
  history.replaceState(null, "", hash);
  el.scrollIntoView({ block: "start" });
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/** Resolve once `el` finishes its own CSS animation (or after `ms`). */
export function afterAnimation(el: HTMLElement, ms: number): Promise<void> {
  return new Promise((resolve) => {
    if (prefersReducedMotion().matches) return resolve();
    const done = () => {
      clearTimeout(t);
      el.removeEventListener("animationend", onEnd);
      resolve();
    };
    const onEnd = (e: AnimationEvent) => {
      if (e.target === el) done();
    };
    const t = setTimeout(done, ms);
    el.addEventListener("animationend", onEnd);
  });
}

/** Run `fn` at most once per animation frame. */
export function rafThrottle(fn: () => void) {
  let ticking = false;
  return () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      fn();
    });
  };
}

/** True when keyboard input should go to a form field instead of a shortcut. */
export const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
