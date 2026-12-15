"use client";

import { useEffect, useRef, useState } from "react";
import { sections, site } from "@/data/site";
import { projects } from "@/data/projects";
import { copyText, goToSection, isTyping, pad2 } from "@/lib/dom";
import { useHydrated } from "@/hooks/useHydrated";

type Item = { group: string; label: string; num?: string; note: string; run: () => void };

const openTab = (url: string) => window.open(url, "_blank", "noopener");

// Everything the palette can do
const items: Item[] = [
  ...sections.map((s, i) => ({
    group: "Sections",
    label: s.label,
    num: pad2(i + 1),
    note: s.hint,
    run: () => goToSection("#" + s.id),
  })),
  ...projects.map((p, i) => ({
    group: "Projects",
    label: p.title,
    note: "Open case study",
    // same as clicking the row's button, so focus returns there on close
    run: () => document.querySelector<HTMLButtonElement>(`.pv-plist [data-project="${i}"]`)?.click(),
  })),
  { group: "Actions", label: "Open resume", note: "PDF", run: () => openTab(site.resume) },
  {
    group: "Actions",
    label: "Copy email address",
    note: site.email,
    run: () => void copyText(site.email),
  },
  {
    group: "Actions",
    label: "Send an email",
    note: "Opens your mail app",
    run: () => {
      location.href = "mailto:" + site.email;
    },
  },
  { group: "Actions", label: "GitHub", note: site.github.label, run: () => openTab(site.github.href) },
  { group: "Actions", label: "LinkedIn", note: "Profile", run: () => openTab(site.linkedin) },
];

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

/* Command palette: Ctrl/Cmd + K or "/" opens it; arrows move, Enter runs, Esc closes. */
export default function CommandPalette() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const opener = useRef<Element | null>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const hydrated = useHydrated();

  const q = query.trim().toLowerCase();
  const shown = items.filter((it) => !q || (it.label + " " + it.note + " " + it.group).toLowerCase().includes(q));
  const active = Math.min(index, Math.max(0, shown.length - 1));

  // keep the selected option in view
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [active, query]);

  const open = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    opener.current = document.activeElement;
    setQuery("");
    setIndex(0);
    dialog.showModal();
    inputRef.current?.focus();
  };
  const close = (restore = true) => {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;
    dialog.close();
    if (restore && opener.current instanceof HTMLElement) opener.current.focus();
  };
  const choose = (i: number) => {
    const it = shown[i];
    if (!it) return;
    close(false);
    it.run();
  };

  // latest open/close for the global shortcut listener
  const actions = useRef({ open, close });
  useEffect(() => {
    actions.current = { open, close };
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        if (document.querySelector("dialog[open]:not(#np-palette)")) return;
        e.preventDefault();
        if (dialog?.open) actions.current.close();
        else actions.current.open();
      } else if (e.key === "/" && !isTyping(e.target) && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        actions.current.open();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button className="np-k" type="button" aria-haspopup="dialog" aria-controls="np-palette" onClick={open}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span>Search</span>
        <kbd data-k-hint="">{hydrated && isMac() ? "⌘ K" : "Ctrl K"}</kbd>
      </button>

      <dialog
        className="np-palette"
        id="np-palette"
        aria-label="Search the portfolio"
        ref={dialogRef}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        <div className="np-palette__box">
          <label className="visually-hidden" htmlFor="np-q">
            Search sections, projects and actions
          </label>
          <input
            id="np-q"
            ref={inputRef}
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="Search sections, projects or actions"
            role="combobox"
            aria-expanded="true"
            aria-controls="np-results"
            aria-autocomplete="list"
            aria-activedescendant={shown.length ? `np-opt-${active}` : undefined}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                if (shown.length) setIndex((active + 1) % shown.length);
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                if (shown.length) setIndex((active - 1 + shown.length) % shown.length);
              } else if (e.key === "Enter") {
                e.preventDefault();
                choose(active);
              }
            }}
          />
          <ul className="np-palette__list" id="np-results" role="listbox" aria-label="Results" ref={listRef}>
            {!shown.length && (
              <li className="np-palette__empty">No matches. Try a section name, a project or &apos;resume&apos;.</li>
            )}
            {shown.flatMap((it, i) => {
              const out = [];
              if (i === 0 || shown[i - 1].group !== it.group) {
                out.push(
                  <li key={"g-" + it.group} className="np-palette__group" role="presentation">
                    {it.group}
                  </li>
                );
              }
              out.push(
                <li
                  key={it.group + it.label}
                  className="np-palette__item"
                  id={`np-opt-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => {
                    if (index !== i) setIndex(i);
                  }}
                  onClick={() => choose(i)}
                >
                  {it.num && <b>{it.num}</b>}
                  {it.label}
                  {it.note && <small>{it.note}</small>}
                </li>
              );
              return out;
            })}
          </ul>
          <p className="np-palette__foot">
            <span>
              <kbd>&#8593;</kbd>
              <kbd>&#8595;</kbd> move
            </span>
            <span>
              <kbd>Enter</kbd> open
            </span>
            <span>
              <kbd>Esc</kbd> close
            </span>
          </p>
        </div>
      </dialog>
    </>
  );
}
