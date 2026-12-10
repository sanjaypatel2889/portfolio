# Agent Swarm Portfolio — plan

## Research (Dec 2026)
| Source | What it shows |
|---|---|
| @jai4z reel `DfZFAfzs3Ng` (25K likes) | Dark + orange-red poster style, giant gradient "PORTFOLIO" behind a B&W cutout, 12 named bot cursors, "BOOTING AGENTS 12/12" loader, wireframe → content, control pill `12 AGENTS LIVE · pause · AGENTS ON · STOP`, agents cluster at "SHIP IT FOR REAL." |
| @sahirveerancheri reel `DfWWldaTQTz` (405K likes) + live site saailab.org | The origin of the "Agentic Build" trend: cursors swarm a loader, "Touring" auto-scroll, `19 agents · 83 / 254 layers` counter, agents type text letter by letter with I-beams, drag boxes with `663 × 71` size tags, crosshair cursors |
| @dododididaw reel `DfMhyC7Ma31` (129K likes) | Same concept ("let the agents work") |
| cursor-swarm.js, UX Pilot cursor animation, Framer "Agent Cursor Swarm" | Libraries/components for the same effect — we build our own engine instead (no dependency, full control) |

## Concept
The page builds itself: when it opens, a swarm of 12 AI agents boots up and constructs the site layer by layer in front of the visitor. On-brand for an AI/ML & GenAI engineer who builds multi-agent systems.

## Architecture (Vite + React 19 + TS, no three.js)
```
src/swarm/agents.ts    12 agents: name, colour, role (text / frame / media / review)
src/swarm/engine.ts    SwarmEngine: layer scan, scheduler, rAF sim, overlay DOM, HUD store
src/swarm/store.ts     tiny external store → React HUD via useSyncExternalStore
src/components/        Preloader (BOOTING AGENTS), Nav pill, ControlPill HUD, SectionIndex
src/sections/          Hero, Work, Archive, Record, About, Contact (+ footer)
src/data/content.ts    all copy (single source of truth)
```

### Layers
Any element with `data-l` is a layer. Types:
- `type` — text is typed character by character (I-beam cursor, coloured caret, selection outline). Layout never shifts: untyped characters stay in the DOM as invisible "ghost" text.
- `wipe` — agent drags a selection box (crosshair cursor, live `Name · W × H` tag); the element is revealed by a clip-path that follows the box.
- `media` — wipe + scan line (images).
- `frame` — container: its background/border fade in after the box is drawn; children are separate layers and wait for it.
- `pop` — small elements (chips, buttons): fast box + scale-in.

Pending layers show as blue dashed wireframe boxes (blueprint), drawn in the overlay.

### Scheduler
Layers in DOM order; a layer is eligible when it is near the viewport (IntersectionObserver) and its parent layer is built. Idle agents claim the best eligible layer by score (DOM order + distance + role match). Layers visible for >5 s without an agent become urgent. Speed 1×/2×/4×.

### Overlay
One absolutely-positioned "world" container sized to the document (overflow clip) holds cursors, selection boxes and wireframes in document coordinates — no scroll syncing, no jitter.

### HUD (control pill)
`● 12 AGENTS LIVE | 83 / 254 LAYERS ▬▬ | ⏸ | 1× | TOUR | SKIP` → when done: `✓ 254 LAYERS SHIPPED | ↻ REBUILD`.

### Finale
When everything is built the swarm flocks around "SHIP IT FOR REAL." in Contact; otherwise agents wander and run review passes (`Review ✓`, `Lint · 0 issues`).

### Accessibility / performance
`prefers-reduced-motion` → site renders fully built, agents off. 6 agents on small screens. All text is real DOM text. Only transforms animate.
