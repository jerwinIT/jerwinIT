"use client";

import { useRef } from "react";
import { announce, copyText } from "@/lib/dom";

/* "#" beside each heading: go to the section and copy its link. */
export default function SectionAnchor({ id, label }: { id: string; label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  return (
    <a
      ref={ref}
      className="pv-anchor"
      href={`#${id}`}
      aria-label={`Copy link to ${label}`}
      onClick={async (e) => {
        e.preventDefault();
        history.replaceState(null, "", `#${id}`);
        document.getElementById(id)?.scrollIntoView({ block: "start" });
        if (await copyText(location.href)) {
          const a = ref.current;
          if (!a) return;
          a.classList.add("is-done");
          announce("Link copied");
          clearTimeout(timer.current);
          timer.current = setTimeout(() => a.classList.remove("is-done"), 1800);
        }
      }}
    >
      #
    </a>
  );
}
