# Portfolio (Next.js)

Next.js port of the static site in the original static `portfolio/` site. Same markup, CSS and behaviour. The page is prerendered; the contact form posts to `app/api/contact/route.ts`, which sends mail through Resend.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (.next/)
npm run lint
```

## Contact form email (Resend)

Create `.env.local` (git-ignored) and add the same variables in Vercel → Project → Settings → Environment Variables:

```bash
RESEND_API_KEY=re_...
CONTACT_TO_EMAIL=you@example.com                  # optional, defaults to site.email
CONTACT_FROM_EMAIL="Portfolio <hello@yourdomain>" # optional, needs a domain verified in Resend
```

Without `CONTACT_FROM_EMAIL` it sends from `onboarding@resend.dev`, which Resend only delivers to the email you signed up to Resend with. Replies go straight to the visitor (`reply_to`).

## Where things live

- `data/` – all page text: `site.ts` (contact, links, nav sections), `hero.ts`, `why.ts`, `projects.ts` (rows and case studies), `experience.ts`, `build.ts` (How I build steps and code examples), `skills.ts`, `contact.ts`.
- `components/ProjectScreens.tsx` – the mock "screens" in the case studies (sample data drawn in HTML).
- `app/styles.css`, `app/layout.css`, `app/nav.css` – the original CSS, imported in that order from `app/layout.tsx`. Only change: `--font` / `--mono` now start with the `next/font` variables.
- `components/` – one component per section, plus `Sidebar`, `ProjectModal`, `CommandPalette`.
- `hooks/` – the old `site.js` / `nav.js` blocks: `useScrollSpy`, `useDrawer`, `useNavExtras` (hints, shortcuts, clock), `usePinnedReveal` (Why hire me), `useTimelineProgress` (Experience), `useBuildPin` and `useFlowEdges` (How I build), `useProjectPeek`.
- `public/assets/` – images, favicon and resume.

The LinkedIn link in `data/site.ts` is still a placeholder.

## README hero

The profile README hero, `.github/readme/hero.svg`, is made from `public/assets/jlp-logo.png`. After replacing the logo, run `python .github/readme/build.py` (needs `pip install pillow`).
