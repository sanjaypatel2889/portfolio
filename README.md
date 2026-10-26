# Portfolio

A 3D, scroll-driven developer portfolio: the camera flies through a neon corridor as you scroll.

**Stack:** Vite · React 19 · TypeScript · three.js via @react-three/fiber + drei + postprocessing · GSAP (ScrollTrigger, SplitText, ScrambleText) · Lenis smooth scroll.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build locally
```

## Make it yours

1. **Content** — edit `src/data/content.ts` (name, tagline, projects, archive, experience, skills, links). Every section reads from it.
2. **Photo** — drop an image in `public/` (e.g. `public/me.jpg`) and set `profile.portrait: '/me.jpg'`.
3. **Resume / booking link** — put `resume.pdf` in `public/` and set `profile.resume: '/resume.pdf'`; set `profile.bookingLink` to a Cal.com / Google Calendar link to make "LET'S BUILD" book a call.
4. **SEO** — update the title, description and URLs in `index.html`, and add a 1200×630 `public/og.png` for link previews.
5. **Colours / fonts** — change the tokens in `src/styles/tokens.css`; 3D colours live at the top of `src/three/elements.tsx`.

## How it works

| Piece | File |
|---|---|
| Scroll → 3D bridge (no React re-renders) | `src/lib/scrollState.ts`, `src/hooks/useLenis.ts` |
| Device quality tiers + reduced motion | `src/hooks/usePerfTier.ts` |
| Camera dolly, grid, bloom | `src/three/Scene.tsx` |
| Stream lines, particles, hex rings, neural core | `src/three/elements.tsx` |
| Masked letter reveal hero | `src/sections/Hero.tsx` |
| Pinned word-by-word statement + counters | `src/sections/Statement.tsx` |
| Sticky stacking project cards | `src/sections/Work.tsx` |
| Ctrl/⌘+K command menu | `src/components/CommandPalette.tsx` |

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. On vercel.com → **Add New Project** → import the repo. Vercel detects Vite automatically (build `npm run build`, output `dist`).
3. Or from the terminal: `npm i -g vercel` then `vercel` (preview) and `vercel --prod`.
