# Design system

The visual language of the portfolio, written down so side projects can match it. Everything here comes from `app/styles.css`, `app/layout.css` and `app/nav.css`. When this file and the CSS disagree, the CSS wins.

**In one line:** a quiet, near-black workspace with a cold blue cast, one teal accent family, a grotesque sans for words and a mono for labels, numbers and code. Surfaces are separated by hairline borders, not by shadows.

---

## 1. Principles

1. **Dark first, low glare.** Backgrounds are near-black with a blue tint (not pure `#000`). Text is a soft white (not pure `#fff`).
2. **One accent.** Teal is the only brand colour. Mint is teal's light tone for text and icons. Amber is the only warning colour. Don't add new hues for decoration.
3. **Hairlines, not shadows.** Cards and inputs get a 1px *inset* border (`box-shadow: inset 0 0 0 1px …`). Drop shadows are only used as a teal glow on an active item.
4. **Mono means "data".** Labels, counters, timestamps, step numbers, keyboard hints and code use the mono font. Prose and headings never do.
5. **Muted by default, bright on purpose.** Body copy under a heading is `--muted`. Only headings, key values and active items use `--text` or `--mint`.
6. **Motion is optional.** Every animation lives behind `prefers-reduced-motion: no-preference`, and content is visible without JavaScript.

---

## 2. Colour

### Surfaces (darkest to lightest)

| Token | Value | Use |
|---|---|---|
| `--canvas` | `#05080C` | Deepest layer: code blocks, the canvas things sit on |
| `--ink` | `#0A0E14` | Page background, panels, top bar, `<meta name="theme-color">` |
| `--raised` | `#111820` | Cards, inputs, nodes |
| `--raised-2` | `#18212B` | Hover on raised items |
| *(sidebar)* | `#111827` | Side column / drawer, so it reads as its own plane |

### Text

| Token | Value | Contrast on ink | Use |
|---|---|---|---|
| `--text` | `#E6EDF0` | 16:1 | Headings, key values, body text that matters |
| `--muted` | `#8A96A2` | 6.4:1 | Intros, descriptions, labels, captions |
| faint | `rgb(var(--text-rgb) / .22–.35)` | — | Line numbers, inactive counters, notes in code captions |

### Lines

| Token | Value | Use |
|---|---|---|
| `--line` | `rgb(var(--text-rgb) / 0.07)` | Default borders, section dividers, list rules |
| `--line-2` | `rgb(var(--text-rgb) / 0.13)` | Input borders, quiet buttons, stronger edges |

### Accent (teal family)

| Token | Value | Use |
|---|---|---|
| `--teal` | `#0D9488` | Diagram lines, ports, dots, active borders, link underlines, small mono labels |
| `--teal-deep` | `#0F766E` | Filled buttons, accent tiles, skip link |
| `--accent-hover` | `#0E7F76` | Hover on filled buttons |
| `--on-accent` | `#F0FDFA` | Text on `--teal-deep` (5.3:1) |
| `--mint` | `#5EEAD4` | Accent text and icons, focus outline, kickers, link hover (12:1 on ink) |

Tinted teal surfaces are made from `--accent-rgb`:
- background tint: `rgb(var(--accent-rgb) / 0.08)`; hover tint: `/ 0.1`
- border: `inset 0 0 0 1px rgb(var(--accent-rgb) / 0.3)`
- focus ring on inputs: `0 0 0 3px rgb(var(--accent-rgb) / 0.2)`
- glow on an active dot or number: `0 0 12px rgb(var(--accent-rgb) / .55)`

### Status colours

| Role | Value | Use |
|---|---|---|
| Warning | `--amber` `#E8B04A` | Warning dots, pills, failed bars. Pill tint: `rgba(251, 191, 36, 0.1)` |
| Info | `#7FA8C9` (chip text `#A9C7DE`, tint `rgb(127 168 201 / 0.14)`) | Neutral info in charts and chips |
| Error | border `#F87171`, text `#FCA5A5` | Form validation only |

### Code highlighting

| Part | Colour |
|---|---|
| Plain code | `--muted` |
| Keywords | `--mint` |
| Strings | `#D9C27A` |
| Punctuation / names | `--text` |
| Comments | `#6E7A88` |
| Background | `--canvas` |

---

## 3. Typography

| Role | Font | Notes |
|---|---|---|
| `--font` | **Bricolage Grotesque** (variable, optical size on) | Everything readable: headings, body, buttons |
| `--mono` | **JetBrains Mono** 400 | Labels, numbers, timestamps, code, keyboard hints |

Both are on Google Fonts. In Next.js load them with `next/font/google` (`Bricolage_Grotesque` with `axes: ["opsz"]`, `JetBrains_Mono` weight 400), and keep the variable names `--font` and `--mono`.

Body: `font: 400 1rem/1.6 var(--font); font-optical-sizing: auto; -webkit-font-smoothing: antialiased;`

### Scale

| Token | Size | Typical use |
|---|---|---|
| `--fs-xs` | 0.8125rem (13px) | Mono labels, pills, captions, timestamps |
| `--fs-sm` | 0.875rem (14px) | Buttons, card text, form labels, key/value lists |
| `--fs-base` | 1rem (16px) | Body |
| `--fs-md` | 1.125rem (18px) | Section intros, hero subtitle |
| `--fs-lg` | 1.5rem | Small headings |
| `--fs-xl` | 2.125rem | Large stat numbers |

### Headings

Headings are heavy-ish (600–650), tight and negatively tracked. The bigger the size, the tighter the tracking and line height.

| Element | Size | Weight | Tracking | Line height |
|---|---|---|---|---|
| Hero `h1` | `clamp(2.3rem, 4.4vw, 3.5rem)` | 650 | -0.038em | 1.04, `text-wrap: balance`, `max-width: 17ch` |
| Section `h2` | `clamp(2rem, 3.4vw, 2.75rem)` | 650 | -0.042em | 1.02 |
| Card / list `h3` | 1.3–1.375rem | 600 | -0.02em | 1.25 |
| Small `h3` in cards | `--fs-base` | 600 | -0.01em | 1.35 |

Keep prose narrow: intros `max-width: 52–60ch`, hero subtitle `54ch`.

### Labels

- **Kicker** (above a heading): `--mint`, `--fs-xs`, weight 600, `letter-spacing: .14em`, uppercase.
- **Mono label** (eyebrow on a list item, definition term): `--muted` or `--teal`, mono, `--fs-xs` or `.7rem`, weight 500, `letter-spacing: .08em`, uppercase.
- **Counters and numbers**: mono with `font-variant-numeric: tabular-nums`. Step numbers like `01`, `02` are zero-padded and coloured `--teal`.

---

## 4. Shape, spacing and layout

### Radius

| Radius | Use |
|---|---|
| 6px | Focus outline, small icon buttons |
| 8–10px | Buttons, inputs, small tiles |
| 12px | Cards, code blocks |
| 14–18px | Large panels, modals |
| 999px | Pills and chips |
| 50% | Dots, avatars |

### Spacing

Built on rem steps: `.4`, `.5`, `.6`, `.75`, `1`, `1.25`, `1.75`, `2`, `2.5rem`. Gaps inside components are usually `.5–1rem`; between blocks `1.75–2.5rem`.

Section rhythm:
- Section padding: `padding-block: clamp(4rem, 8vw, 6.25rem)`
- Sections are separated by `border-top: 1px solid var(--line)`
- Heading block to content: `margin-bottom: 2.25rem`

### Page layout

- Two columns on desktop: a sticky profile/side column `clamp(330px, 29vw, 400px)` with a right `--line` border, and a scrolling main column `width: min(880px, 100%)` centred, padded `0 clamp(1.5rem, 4.5vw, 4.5rem)`.
- Below 1024px the side column becomes a top bar and a slide-in drawer.

### Breakpoints

| Query | Meaning |
|---|---|
| `max-width: 480px` | Small phones |
| `max-width: 640px` / `860px` | Phone / small tablet tweaks |
| `max-width: 1023px` | Single column, drawer navigation |
| `min-width: 1024px` | Desktop layout, sticky side column, pinned scroll sections |
| `min-width: 1500px` | Wide screens: more room, larger type |
| `min-width: 1024px and max-height: 720px / 640px` | Short laptop screens: tighten the side column |

Test at 375, 768, 1366×768, 1440×900 and 1907 wide.

---

## 5. Components

Copy these as a starting point.

### Buttons

```css
.btn {
  display: inline-flex; align-items: center; justify-content: center;
  min-height: 40px; padding: 0 1.05rem;
  border: 0; border-radius: 10px;
  background: var(--teal-deep); color: var(--on-accent);
  font: 600 var(--fs-sm) var(--font); text-decoration: none; cursor: pointer;
  transition: background-color .2s;
}
.btn:hover { background: var(--accent-hover); }

/* secondary: outlined, transparent */
.btn--quiet { background: transparent; color: var(--text); box-shadow: inset 0 0 0 1px var(--line-2); }
.btn--quiet:hover { background: rgb(var(--text-rgb) / .06); }

.btn--block { width: 100%; min-height: 46px; }
```

One filled button per view. Everything else is `--quiet`.

### Links

```css
.link {
  color: var(--text);
  text-decoration: underline; text-decoration-color: var(--teal); text-underline-offset: .25em;
}
.link:hover { color: var(--mint); }
```

### Cards

```css
.item {
  padding: 1.1rem 1.15rem; border-radius: 12px;
  background: var(--raised); box-shadow: inset 0 0 0 1px var(--line);
}
.item h3 { font-size: var(--fs-base); font-weight: 600; letter-spacing: -0.01em; line-height: 1.35; }
.item p  { color: var(--muted); font-size: var(--fs-sm); }

/* highlighted card */
.item--boxed { background: rgb(var(--accent-rgb) / .08); box-shadow: inset 0 0 0 1px rgb(var(--accent-rgb) / .3); }
```

Active or selected items get a teal edge: `box-shadow: inset 0 0 0 1px var(--teal)`, or a left bar `inset 2px 0 0 var(--teal)` (`--amber` for warnings).

### Pills

```css
.pill { width: fit-content; padding: .1rem .55rem; border-radius: 999px; font-size: var(--fs-xs); }
.pill--amber { color: var(--amber); background: rgba(251, 191, 36, .1); }
```

### Key/value list

```css
.kv { border-top: 1px solid var(--line); }
.kv div {
  display: grid; grid-template-columns: 7.5rem 1fr; gap: 1rem;
  padding: .8rem 0; border-bottom: 1px solid var(--line); font-size: var(--fs-sm);
}
.kv dt { color: var(--muted); }
.kv dd { overflow-wrap: anywhere; }
```

### Form fields

```css
.field label { display: block; margin-bottom: .4rem; color: var(--muted); font-size: var(--fs-sm); }
.field input, .field textarea {
  width: 100%; min-height: 46px; padding: .7rem .85rem;
  border: 0; border-radius: 10px;
  background: var(--raised); color: var(--text); font: 400 var(--fs-base) var(--font);
  box-shadow: inset 0 0 0 1px var(--line-2); transition: box-shadow .2s;
}
.field input:focus, .field textarea:focus {
  outline: none;
  box-shadow: inset 0 0 0 1px var(--teal), 0 0 0 3px rgb(var(--accent-rgb) / .2);
}
.field [aria-invalid="true"] { box-shadow: inset 0 0 0 1px #f87171; }
.field__err { margin-top: .35rem; color: #fca5a5; font-size: var(--fs-sm); }
.field__err:empty { display: none; }
```

Validate on blur, re-check on input once a field has an error, and link the message with `aria-describedby`.

### Code block

```css
.code { border-radius: 12px; overflow: hidden; background: var(--canvas); box-shadow: inset 0 0 0 1px var(--line); }
.code figcaption { padding: .5rem .9rem; border-bottom: 1px solid var(--line); color: var(--muted); font: 400 var(--fs-xs) var(--mono); }
.code pre { margin: 0; padding: .9rem; font: 400 .78rem/1.7 var(--mono); white-space: pre-wrap; color: var(--muted); }
.code .k { color: var(--mint); }   /* keyword */
.code .s { color: #d9c27a; }       /* string */
.code .p { color: var(--text); }   /* name */
.code .c { color: #6e7a88; }       /* comment */
```

### Section header

```html
<header class="pv-head">
  <p class="pv-kicker">Optional kicker</p>
  <h2 class="pv-h2">Short, plain heading</h2>
  <p class="pv-intro">One or two sentences in --muted, max 60ch.</p>
</header>
```

### Icons

Line icons from an inline SVG sprite: `fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round`. They take the colour of the text around them (`--muted` normally, `--mint` when active).

---

## 6. Motion

- Easing: `--ease: cubic-bezier(0.2, 0.8, 0.2, 1)` for anything that moves.
- Durations: `.2s` for colour, background and border changes; `.25–.3s` for drawers and small transforms; `.6s` for reveal-on-scroll.
- Reveal: start at `opacity: .14; transform: translateY(14px)`, end at `opacity: 1; transform: none`. Stagger children by `.06s`.
- Hidden starting states only apply after JavaScript adds a `data-anim` attribute, so nothing is hidden without JS.
- Wrap all of it, including `scroll-behavior: smooth`, in `@media (prefers-reduced-motion: no-preference)`.
- No animation library is needed.

---

## 7. Accessibility

- Focus: `:focus-visible { outline: 2px solid var(--mint); outline-offset: 3px; border-radius: 6px; }`. Never remove it without a replacement (inputs use the teal ring instead).
- Contrast: keep text on `--ink` at `--muted` or brighter. Put only `--on-accent` on `--teal-deep`.
- Provide a skip link (`--teal-deep` background, visible on focus).
- Touch targets are at least 40px tall (46px for full-width buttons and inputs).
- Dialogs and drawers trap focus, close on Escape, lock page scroll and return focus to the opener.
- Announce copy and success actions through a polite `aria-live` region.

---

## 8. Starter tokens

Paste this into a new project's global CSS:

```css
:root {
  --canvas: #05080c;
  --ink: #0a0e14;
  --raised: #111820;
  --raised-2: #18212b;
  --text: #e6edf0;
  --muted: #8a96a2;
  --text-rgb: 230 237 240;
  --ink-rgb: 10 14 20;
  --line: rgb(var(--text-rgb) / 0.07);
  --line-2: rgb(var(--text-rgb) / 0.13);

  --teal: #0d9488;
  --teal-deep: #0f766e;
  --accent-hover: #0e7f76;
  --on-accent: #f0fdfa;
  --mint: #5eead4;
  --accent-rgb: 13 148 136;
  --mint-rgb: 94 234 212;
  --amber: #e8b04a;

  --font: "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif;
  --mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

  --fs-xs: 0.8125rem;
  --fs-sm: 0.875rem;
  --fs-base: 1rem;
  --fs-md: 1.125rem;
  --fs-lg: 1.5rem;
  --fs-xl: 2.125rem;

  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
}

*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--ink);
  color: var(--text);
  font: 400 var(--fs-base)/1.6 var(--font);
  font-optical-sizing: auto;
  -webkit-font-smoothing: antialiased;
}
:focus-visible { outline: 2px solid var(--mint); outline-offset: 3px; border-radius: 6px; }
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
```

Also set `<meta name="theme-color" content="#0A0E14">`.

---

## 9. Checklist for a new side project

- [ ] Starter tokens pasted; no new accent hues added
- [ ] Bricolage Grotesque + JetBrains Mono loaded
- [ ] Page background `--ink`, cards `--raised` with a `--line` inset border
- [ ] One filled teal button per view; the rest are quiet
- [ ] Labels, numbers and code in mono; prose in the sans
- [ ] Intros in `--muted`, at most 60ch wide
- [ ] Mint focus outline visible on every interactive element
- [ ] Animations behind `prefers-reduced-motion: no-preference`
- [ ] Checked at 375, 768, 1366 and 1440 wide
