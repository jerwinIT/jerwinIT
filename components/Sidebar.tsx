"use client";

import { useRef, type CSSProperties } from "react";
import { navIdleHint, sections, site } from "@/data/site";
import { goToSection, pad2 } from "@/lib/dom";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { useDrawer } from "@/hooks/useDrawer";
import { manilaTime, useLocalTime, useNavHint, useShortcuts } from "@/hooks/useNavExtras";

const ids = sections.map((s) => s.id);
const total = pad2(sections.length);

/* Profile column (sticky on desktop). On small screens the brand row is the
   sticky top bar and the nav is a slide-in drawer. Also renders the keyboard
   shortcut sheet and the drawer scrim, which sit beside it in the shell. */
export default function Sidebar() {
  const fillRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const navListRef = useRef<HTMLOListElement>(null);

  const current = useScrollSpy(ids, fillRef);
  const { open, setOpen } = useDrawer({ drawerRef, menuRef, profileRef });
  const { hint, show: showHint, reset: resetHint } = useNavHint(navIdleHint);
  const { sheetOpen, sheetRef } = useShortcuts(ids, goToSection);
  const now = useLocalTime();

  const count = pad2(current + 1);

  return (
    <>
      <aside className="pv-side" aria-label="Profile and navigation">
        {/* Brand row. On small screens this becomes the sticky top bar. */}
        <div className="pv-top">
          <a className="pv-brand" href="#top" aria-label="Jerwin Peria, back to top">
            <span className="brand__mark">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, same markup as before */}
              <img src={site.logo} alt="" width={1536} height={1024} />
            </span>
          </a>
          <p className="pv-top__where" aria-hidden="true">
            <span className="pv-count" data-count="">
              {count}
            </span>
            <span className="pv-top__of">/{total}</span>{" "}
            <span className="pv-top__label" data-current-label="">
              {sections[current].label}
            </span>
          </p>
          <button
            ref={menuRef}
            className="pv-menu"
            type="button"
            aria-expanded={open}
            aria-controls="pv-drawer"
            onClick={() => setOpen(!open)}
          >
            <span className="pv-menu__bars" aria-hidden="true">
              <i></i>
              <i></i>
            </span>
            <span className="pv-menu__text">{open ? "Close" : "Menu"}</span>
          </button>
        </div>

        <div className="profile pv-profile" ref={profileRef}>
          <div className="portrait">
            <div className="halftone" aria-hidden="true"></div>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, same markup as before */}
            <img src={site.portrait.src} alt={site.portrait.alt} width={1023} height={1172} fetchPriority="high" />
          </div>
          <div className="profile__id">
            <p className="profile__name">{site.fullName}</p>
            <p className="profile__role">{site.role}</p>
          </div>
          <p className="pv-status">
            <span className="pv-status__dot" aria-hidden="true"></span>{" "}
            <span>
              <b>Available for new roles</b>
              {site.availability}
              <span className="pv-clock" hidden={!now}>
                ,{" "}
                <time data-clock="" dateTime={now?.toISOString()}>
                  {now ? manilaTime.format(now) : ""}
                </time>{" "}
                in Batangas
              </span>
            </span>
          </p>
          <div className="profile__meta">
            <p className="profile__badge">{site.badge}</p>
            <p className="profile__place">{site.place}</p>
          </div>
          <div className="profile__actions">
            <a className="btn" href="#contact">
              Get in touch
            </a>
            <a className="btn btn--quiet" href={site.resume} target="_blank" rel="noopener">
              Resume
            </a>
          </div>
        </div>

        {/* Section navigation and links. On small screens this is the drawer. */}
        <div
          className={open ? "pv-drawer is-open" : "pv-drawer"}
          id="pv-drawer"
          ref={drawerRef}
          onClick={(e) => {
            if ((e.target as Element).closest(".pv-nav a")) setOpen(false, { returnFocus: false });
            // a tap on the empty glass around the links closes the menu
            else if (open && !(e.target as Element).closest("a, button")) setOpen(false);
          }}
        >
          <nav className="pv-nav" aria-label="Sections">
            <div className="pv-progress" aria-hidden="true">
              <span className="pv-progress__count">
                <span data-count="">{count}</span> / {total}
              </span>
              <span className="pv-progress__track">
                <i className="pv-progress__fill" ref={fillRef}></i>
              </span>
            </div>
            <ol
              ref={navListRef}
              onMouseLeave={resetHint}
              onBlur={(e) => {
                if (!navListRef.current?.contains(e.relatedTarget as Node)) resetHint();
              }}
            >
              {sections.map((s, i) => (
                <li key={s.id} style={{ "--i": i + 1 } as CSSProperties}>
                  <a
                    href={`#${s.id}`}
                    data-label={s.label}
                    data-hint={s.hint}
                    aria-current={i === current ? "true" : undefined}
                    onMouseEnter={() => showHint(s.hint)}
                    onFocus={() => showHint(s.hint)}
                  >
                    <span className="pv-nav__num">{pad2(i + 1)}</span>
                    {s.label}
                  </a>
                </li>
              ))}
            </ol>
            <p
              className={["pv-hint", hint.isHint && "is-hint", hint.swap && "is-swap"].filter(Boolean).join(" ")}
              aria-hidden="true"
            >
              <span data-hint-text="">{hint.text}</span>
            </p>
          </nav>

          <ul className="pv-social" aria-label="Elsewhere">
            <li>
              <a href={`mailto:${site.email}`} aria-label="Email" title="Email">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </a>
            </li>
            <li>
              <a href={site.github.href} target="_blank" rel="noopener" aria-label="GitHub" title="GitHub">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.1-1.2-.3-2.4-1-3.5.3-1.1.3-2.4 0-3.5 0 0-1 0-3 1.5a10.4 10.4 0 0 0-6 0C7 2 6 2 6 2c-.3 1.1-.3 2.4 0 3.5A5.4 5.4 0 0 0 5 9c0 3.5 3 5.5 6 5.5-.4.5-.7 1-.8 1.6-.2.6-.2 1.3-.2 1.9v4" />
                  <path d="M9 18c-4.5 2-5-2-7-2" />
                </svg>
              </a>
            </li>
            <li>
              <a href={site.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" title="LinkedIn">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
            </li>
          </ul>
        </div>
      </aside>

      <div
        className="pv-keys"
        id="pv-keys"
        role="dialog"
        aria-labelledby="pv-keys-title"
        hidden={!sheetOpen}
        ref={sheetRef}
      >
        <p className="pv-keys__title" id="pv-keys-title">
          Keyboard shortcuts
        </p>
        <dl>
          <div>
            <dt>
              <kbd>1</kbd>&#8211;<kbd>{sections.length}</kbd>
            </dt>
            <dd>Jump to a section</dd>
          </div>
          <div>
            <dt>
              <kbd>?</kbd>
            </dt>
            <dd>Show or hide this list</dd>
          </div>
          <div>
            <dt>
              <kbd>Esc</kbd>
            </dt>
            <dd>Close</dd>
          </div>
        </dl>
      </div>
      <button
        className="pv-scrim"
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        hidden={!open}
        onClick={() => setOpen(false)}
      ></button>
    </>
  );
}
