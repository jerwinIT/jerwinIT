# Portfolio (Next.js)

Next.js port of the static site in the original static `portfolio/` site. Same markup, CSS and behaviour; builds to plain static files.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export in out/
npm run lint
```

## Where things live

- `data/` – all page text: `site.ts` (contact, links, nav sections), `hero.ts`, `why.ts`, `projects.ts` (rows and case studies), `experience.ts`, `build.ts` (How I build steps and code examples), `skills.ts`, `contact.ts`.
- `components/ProjectScreens.tsx` – the mock "screens" in the case studies (sample data drawn in HTML).
- `app/styles.css`, `app/layout.css`, `app/nav.css` – the original CSS, imported in that order from `app/layout.tsx`. Only change: `--font` / `--mono` now start with the `next/font` variables.
- `components/` – one component per section, plus `Sidebar`, `ProjectModal`, `CommandPalette`.
- `hooks/` – the old `site.js` / `nav.js` blocks: `useScrollSpy`, `useDrawer`, `useNavExtras` (hints, shortcuts, clock), `usePinnedReveal` (Why hire me), `useTimelineProgress` (Experience), `useBuildPin` and `useFlowEdges` (How I build), `useProjectPeek`.
- `public/assets/` – images, favicon and resume.

The LinkedIn link in `data/site.ts` is still a placeholder.

## README cards

The profile README header is an SVG card in `.github/readme/` (a light and a dark version). After changing your name, tagline or availability in `data/`, update the constants at the top of `.github/readme/build.py`, then run `npm run build` and `python .github/readme/build.py` (needs `pip install fonttools brotli pillow`).
