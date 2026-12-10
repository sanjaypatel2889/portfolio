import { AGENTS, type AgentDef, type Role } from './agents';
import { swarmStore } from './store';

/**
 * SwarmEngine — a page that builds itself.
 *
 * Every element with a `data-l` attribute is a "layer". On start, all layers are hidden and drawn
 * as blueprint wireframes; a swarm of agent cursors then claims layers near the viewport and
 * builds them: typing text, dragging out selection boxes, scanning images.
 *
 * Layer attributes:
 *   data-l="type|wipe|media|frame|pop"   how the layer is built (see AGENT_SWARM_PLAN.md)
 *   data-name="Hero title"               label shown on the selection box
 *   data-speed="slow|fast"               typing speed (slow for display headings)
 *   data-dur="1.4"                       override build duration, seconds
 *
 * All overlay DOM lives in one absolutely positioned "world" sized to the document, so cursors,
 * boxes and wireframes use document coordinates and never need syncing with scroll.
 */

type LType = 'type' | 'wipe' | 'media' | 'frame' | 'pop';
type LState = 'pending' | 'active' | 'built';
type Mode = 'idle' | 'travel' | 'work' | 'rest' | 'review';
type Icon = 'arrow' | 'cross' | 'beam';

interface Slot {
  node: Text;
  full: string;
  ghost: HTMLSpanElement;
}

interface Layer {
  index: number;
  el: HTMLElement;
  type: LType;
  name: string;
  state: LState;
  parent: Layer | null;
  visible: boolean;
  visibleSince: number;
  claimed: boolean;
  wire: HTMLDivElement | null;
  slots: Slot[];
  chars: number;
  perChar: number;
  maxDur: number;
  dur: number;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Sel {
  el: HTMLDivElement;
  top: HTMLSpanElement;
  dim: HTMLSpanElement;
  scan: HTMLDivElement | null;
}

interface Agent {
  def: AgentDef;
  el: HTMLDivElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  lx: number;
  ly: number;
  mode: Mode;
  icon: Icon;
  layer: Layer | null;
  // current path (quadratic bezier from f via c to t)
  fx: number;
  fy: number;
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  t: number;
  dur: number;
  // work
  wt: number;
  wdur: number;
  sel: Sel | null;
  caret: HTMLSpanElement | null;
  typed: number;
  rect: Rect | null;
  caretPt: { x: number; y: number } | null;
  // timers
  restLeft: number;
  wanderLeft: number;
  pickCooldown: number;
  seed: number;
  review: Rect | null;
}

export interface EngineOptions {
  root: HTMLElement;
  agentCount: number;
  scrollTo: (y: number, immediate?: boolean) => void;
  /** Cancel any programmatic smooth scroll in flight (so the user's own scroll takes over cleanly). */
  stopScroll?: () => void;
}

const ROLE_OF: Record<LType, Role> = { type: 'text', wipe: 'frame', frame: 'frame', media: 'media', pop: 'frame' };
const WIRE_TAG: Partial<Record<LType, string>> = { frame: 'FRAME', media: 'IMG', wipe: 'BLOCK' };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const SPRING_STEP = 1 / 120;

function docRect(el: Element): Rect {
  const r = el.getBoundingClientRect();
  return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
}

const ICONS = {
  arrow:
    '<svg class="sw-ico sw-ico--arrow" viewBox="0 0 18 22" aria-hidden="true"><path d="M1.5 1.5v16.2l4.4-4.1 3 6.6 3-1.3-3-6.5h6.2z" fill="var(--c)" stroke="#0b0b0c" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  cross:
    '<svg class="sw-ico sw-ico--cross" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1v16M1 9h16" stroke="#0b0b0c" stroke-width="4.2" stroke-linecap="round"/><path d="M9 1.6v14.8M1.6 9h14.8" stroke="var(--c)" stroke-width="2.2" stroke-linecap="round"/></svg>',
  beam:
    '<svg class="sw-ico sw-ico--beam" viewBox="0 0 10 22" aria-hidden="true"><path d="M1.5 1.5c2 0 3.5.8 3.5 2.5v14c0 1.7-1.5 2.5-3.5 2.5M8.5 1.5C6.5 1.5 5 2.3 5 4v14c0 1.7 1.5 2.5 3.5 2.5M3 11h4" fill="none" stroke="#0b0b0c" stroke-width="3.6" stroke-linecap="round"/><path d="M1.5 1.5c2 0 3.5.8 3.5 2.5v14c0 1.7-1.5 2.5-3.5 2.5M8.5 1.5C6.5 1.5 5 2.3 5 4v14c0 1.7 1.5 2.5 3.5 2.5M3 11h4" fill="none" stroke="var(--c)" stroke-width="1.6" stroke-linecap="round"/></svg>',
  bot: '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="1.5" y="3.5" width="9" height="7" rx="2" fill="currentColor"/><rect x="5.4" y="0.8" width="1.2" height="2.4" fill="currentColor"/><circle cx="4.3" cy="7" r="1" fill="var(--c)"/><circle cx="7.7" cy="7" r="1" fill="var(--c)"/></svg>',
};

export class SwarmEngine {
  private opts: EngineOptions;
  private layers: Layer[] = [];
  private agents: Agent[] = [];
  private world: HTMLDivElement | null = null;
  private wiresEl: HTMLDivElement | null = null;
  private selsEl: HTMLDivElement | null = null;
  private agentsEl: HTMLDivElement | null = null;
  private io: IntersectionObserver | null = null;
  private raf = 0;
  private last = 0;
  private built = 0;
  private running = false;
  private complete = false;
  private paused = false;
  private speed: 1 | 2 | 4 = 1;
  private tour = false;
  private cursorsOn = true;
  private lastLayout = 0;
  private lastTour = 0;
  private resizeTimer = 0;
  private homeEl: HTMLElement | null = null;
  private assignments: [Agent, Layer][] = [];

  constructor(opts: EngineOptions) {
    this.opts = opts;
  }

  /* ───────────────────────── setup ───────────────────────── */

  /** Scan layers, hide them and draw the blueprint. Call before first paint. */
  prepare() {
    const els = Array.from(this.opts.root.querySelectorAll<HTMLElement>('[data-l]'));
    const byEl = new Map<HTMLElement, Layer>();
    this.layers = els.map((el, index) => {
      const type = (el.dataset.l as LType) || 'wipe';
      const speed = el.dataset.speed;
      const layer: Layer = {
        index,
        el,
        type,
        name: el.dataset.name || defaultName(type, el),
        state: 'pending',
        parent: null,
        visible: false,
        visibleSince: 0,
        claimed: false,
        wire: null,
        slots: [],
        chars: 0,
        perChar: speed === 'slow' ? 85 : speed === 'fast' ? 9 : 22,
        maxDur: speed === 'slow' ? 1800 : 2300,
        dur: el.dataset.dur ? parseFloat(el.dataset.dur) : 0,
      };
      byEl.set(el, layer);
      return layer;
    });
    for (const layer of this.layers) {
      let p = layer.el.parentElement;
      while (p && p !== this.opts.root) {
        const parent = byEl.get(p);
        if (parent) {
          layer.parent = parent;
          break;
        }
        p = p.parentElement;
      }
    }

    this.homeEl = this.opts.root.querySelector<HTMLElement>('[data-swarm-home]');
    this.buildWorld();
    this.built = 0;
    this.complete = false;
    for (const layer of this.layers) this.hide(layer);
    this.makeWires();
    this.layout(true);

    this.io = new IntersectionObserver(
      (entries) => {
        const now = performance.now();
        for (const e of entries) {
          const layer = byEl.get(e.target as HTMLElement);
          if (!layer) continue;
          layer.visible = e.isIntersecting;
          layer.visibleSince = e.isIntersecting ? layer.visibleSince || now : 0;
        }
      },
      { rootMargin: '0px 0px -40px 0px' },
    );
    for (const layer of this.layers) this.io.observe(layer.el);

    window.addEventListener('resize', this.onResize);
    window.addEventListener('wheel', this.onUserScroll, { passive: true });
    window.addEventListener('touchstart', this.onUserScroll, { passive: true });
    window.addEventListener('keydown', this.onKey);
    document.addEventListener('focusin', this.onFocus);
    document.fonts?.ready.then(() => this.layout(true));

    swarmStore.set({ phase: 'boot', total: this.layers.length, built: 0, agents: this.opts.agentCount });
    this.setProgressVar();
  }

  /** Spawn the agents (optionally from given viewport points) and start building. */
  start(spawn: { x: number; y: number }[] = []) {
    if (this.running) return;
    this.running = true;
    const count = Math.min(this.opts.agentCount, AGENTS.length);
    for (let i = 0; i < count; i++) {
      const p = spawn[i] ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      this.agents.push(this.makeAgent(AGENTS[i], p.x, p.y + window.scrollY, i));
    }
    swarmStore.set({ phase: this.complete ? 'complete' : 'building', agents: count });
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.io?.disconnect();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('wheel', this.onUserScroll);
    window.removeEventListener('touchstart', this.onUserScroll);
    window.removeEventListener('keydown', this.onKey);
    document.removeEventListener('focusin', this.onFocus);
    for (const a of this.agents) this.dropTask(a);
    for (const layer of this.layers) if (layer.state !== 'built') this.reveal(layer, false);
    this.world?.remove();
    this.world = null;
    this.agents = [];
    this.layers = [];
    this.running = false;
  }

  /* ───────────────────────── controls ───────────────────────── */

  setPaused(paused: boolean) {
    this.paused = paused;
    this.world?.classList.toggle('is-paused', paused);
    swarmStore.set({ paused });
  }

  cycleSpeed() {
    this.speed = this.speed === 1 ? 2 : this.speed === 2 ? 4 : 1;
    swarmStore.set({ speed: this.speed });
  }

  setTour(tour: boolean) {
    this.tour = tour && !this.complete;
    this.lastTour = 0;
    swarmStore.set({ tour: this.tour });
  }

  setCursors(visible: boolean) {
    this.cursorsOn = visible;
    this.agentsEl?.classList.toggle('is-hidden', !visible);
    if (!visible) this.skip();
    swarmStore.set({ cursors: visible });
  }

  /** Finish every remaining layer instantly. */
  skip() {
    this.setPaused(false);
    for (const a of this.agents) {
      this.dropTask(a);
      a.mode = 'rest';
      a.restLeft = rand(0.1, 0.5);
    }
    for (const layer of this.layers) if (layer.state !== 'built') this.reveal(layer, false);
    this.checkComplete();
  }

  /** Tear the page back down to a blueprint and build it again. */
  rebuild() {
    this.setPaused(false);
    for (const a of this.agents) {
      this.dropTask(a);
      a.mode = 'rest';
      a.restLeft = rand(0.2, 0.7);
    }
    this.built = 0;
    this.complete = false;
    const now = performance.now();
    for (const layer of this.layers) {
      this.hide(layer);
      if (layer.visible) layer.visibleSince = now;
    }
    this.makeWires();
    this.layout(true);
    this.opts.scrollTo(0, true);
    this.agentsEl?.classList.remove('is-hidden');
    this.cursorsOn = true;
    swarmStore.set({ phase: this.running ? 'building' : 'boot', built: 0, cursors: true });
    this.setProgressVar();
    if (!this.running) this.start();
  }

  /* ───────────────────────── layers ───────────────────────── */

  private hide(layer: Layer) {
    layer.state = 'pending';
    layer.claimed = false;
    layer.el.dataset.ls = 'pending';
    if (layer.type === 'type') {
      // keep layout stable: untyped characters stay in the flow as invisible "ghost" text
      layer.slots = [];
      layer.chars = 0;
      const walker = document.createTreeWalker(layer.el, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      while (walker.nextNode()) nodes.push(walker.currentNode as Text);
      for (const node of nodes) {
        if (node.parentElement?.classList.contains('sw-ghost')) continue;
        const full = node.data;
        if (!full.trim()) continue;
        const ghost = document.createElement('span');
        ghost.className = 'sw-ghost';
        ghost.textContent = full;
        node.data = '';
        node.after(ghost);
        layer.slots.push({ node, full, ghost });
        layer.chars += full.length;
      }
    } else if (layer.type !== 'frame') {
      layer.el.style.clipPath = 'inset(0 100% 100% 0)';
    }
  }

  private reveal(layer: Layer, flash: boolean, color?: string) {
    if (layer.type === 'type') {
      for (const s of layer.slots) {
        s.node.data = s.full;
        s.ghost.remove();
      }
      layer.slots = [];
    } else {
      layer.el.style.clipPath = '';
    }
    layer.state = 'built';
    layer.claimed = false;
    layer.el.dataset.ls = 'built';
    layer.wire?.remove();
    layer.wire = null;
    this.built++;
    if (flash && color && layer.type !== 'type') {
      layer.el.style.setProperty('--sw-c', color);
      layer.el.classList.add('sw-flash');
      window.setTimeout(() => layer.el.classList.remove('sw-flash'), 900);
    }
    swarmStore.set({ built: this.built });
    this.setProgressVar();
  }

  /** Reveal n characters of a text layer and park the caret after the last one. */
  private setTyped(layer: Layer, n: number, caret: HTMLSpanElement | null) {
    let left = n;
    let caretNode: Text | null = null;
    for (const s of layer.slots) {
      const k = clamp(left, 0, s.full.length);
      if (s.node.data.length !== k) {
        s.node.data = s.full.slice(0, k);
        s.ghost.textContent = s.full.slice(k);
      }
      if (!caretNode && (k < s.full.length || s === layer.slots[layer.slots.length - 1])) caretNode = s.node;
      left -= s.full.length;
    }
    if (caret && caretNode && caret.previousSibling !== caretNode) caretNode.after(caret);
  }

  private checkComplete() {
    if (this.complete || this.built < this.layers.length) return;
    this.complete = true;
    this.tour = false;
    swarmStore.set({ phase: 'complete', tour: false });
  }

  private setProgressVar() {
    const total = this.layers.length || 1;
    document.documentElement.style.setProperty('--swp', String(this.built / total));
  }

  /* ───────────────────────── overlay DOM ───────────────────────── */

  private buildWorld() {
    this.world?.remove();
    const world = document.createElement('div');
    world.className = 'sw-world';
    world.setAttribute('aria-hidden', 'true');
    this.wiresEl = document.createElement('div');
    this.selsEl = document.createElement('div');
    this.agentsEl = document.createElement('div');
    this.wiresEl.className = 'sw-wires';
    this.selsEl.className = 'sw-sels';
    this.agentsEl.className = 'sw-agents';
    world.append(this.wiresEl, this.selsEl, this.agentsEl);
    document.body.appendChild(world);
    this.world = world;
  }

  private makeWires() {
    if (!this.wiresEl) return;
    this.wiresEl.textContent = '';
    for (const layer of this.layers) {
      layer.wire = null;
      if (layer.state === 'built') continue;
      const w = document.createElement('div');
      w.className = 'sw-wire';
      w.dataset.k = layer.type;
      const tag = WIRE_TAG[layer.type];
      if (tag) w.dataset.tag = tag;
      this.wiresEl.appendChild(w);
      layer.wire = w;
    }
  }

  /** Re-measure wireframes and the world size. Reads first, then writes. */
  private layout(force = false) {
    const now = performance.now();
    if (!force && now - this.lastLayout < 900) return;
    this.lastLayout = now;
    if (!this.world) return;
    const rects: (Rect | null)[] = this.layers.map((l) => (l.wire ? docRect(l.el) : null));
    const rootR = this.opts.root.getBoundingClientRect();
    const height = Math.ceil(rootR.bottom + window.scrollY);
    this.world.style.height = `${height}px`;
    this.layers.forEach((l, i) => {
      const r = rects[i];
      if (!l.wire || !r) return;
      const s = l.wire.style;
      s.transform = `translate3d(${r.x}px,${r.y}px,0)`;
      s.width = `${r.w}px`;
      s.height = `${r.h}px`;
    });
    // layers hidden by responsive CSS can never be seen: count them as built
    for (const l of this.layers) {
      if (l.state === 'pending' && !l.claimed && l.el.getClientRects().length === 0) this.reveal(l, false);
    }
    this.checkComplete();
  }

  private makeAgent(def: AgentDef, x: number, y: number, i: number): Agent {
    const el = document.createElement('div');
    el.className = 'sw-agent';
    el.style.setProperty('--c', def.color);
    el.dataset.i = 'arrow';
    el.innerHTML = `${ICONS.arrow}${ICONS.cross}${ICONS.beam}<span class="sw-tag">${ICONS.bot}${def.name}</span>`;
    el.style.transform = `translate3d(${x}px,${y}px,0)`;
    this.agentsEl!.appendChild(el);
    return {
      def,
      el,
      x,
      y,
      vx: rand(-900, 900),
      vy: rand(-900, 900),
      lx: x,
      ly: y,
      mode: 'rest',
      icon: 'arrow',
      layer: null,
      fx: x,
      fy: y,
      cx: x,
      cy: y,
      tx: x,
      ty: y,
      t: 1,
      dur: 1,
      wt: 0,
      wdur: 1,
      sel: null,
      caret: null,
      typed: 0,
      rect: null,
      caretPt: null,
      restLeft: 0.05 + i * 0.05,
      wanderLeft: 0,
      pickCooldown: 0,
      seed: Math.random() * 1000,
      review: null,
    };
  }

  private makeSel(color: string, ok = false): Sel {
    const el = document.createElement('div');
    el.className = ok ? 'sw-sel sw-sel--ok' : 'sw-sel';
    el.style.setProperty('--c', color);
    el.innerHTML = '<i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i>';
    const top = document.createElement('span');
    top.className = 'sw-sel-top';
    const dim = document.createElement('span');
    dim.className = 'sw-sel-dim';
    el.append(top, dim);
    this.selsEl!.appendChild(el);
    return { el, top, dim, scan: null };
  }

  private placeSel(sel: Sel, r: Rect) {
    const s = sel.el.style;
    s.transform = `translate3d(${r.x}px,${r.y}px,0)`;
    s.width = `${Math.max(2, r.w)}px`;
    s.height = `${Math.max(2, r.h)}px`;
  }

  private retireSel(sel: Sel | null) {
    if (!sel) return;
    sel.el.classList.add('is-done');
    window.setTimeout(() => sel.el.remove(), 600);
  }

  private setIcon(a: Agent, icon: Icon) {
    if (a.icon === icon) return;
    a.icon = icon;
    a.el.dataset.i = icon;
  }

  /* ───────────────────────── agent brain ───────────────────────── */

  private pick(a: Agent, now: number): Layer | null {
    let best: Layer | null = null;
    let bestScore = Infinity;
    let seen = 0;
    for (const l of this.layers) {
      if (l.state !== 'pending' || l.claimed || !l.visible) continue;
      if (l.parent && l.parent.state !== 'built') continue;
      const r = l.el.getBoundingClientRect();
      const d = Math.hypot(r.left + window.scrollX - a.x, r.top + window.scrollY - a.y);
      let score = seen * 150 + d * 0.45;
      if (ROLE_OF[l.type] === a.def.role) score -= 230;
      if (a.def.role === 'review') score += 140;
      if (now - l.visibleSince > 4500) score -= 4000;
      if (score < bestScore) {
        bestScore = score;
        best = l;
      }
      if (++seen >= 8) break;
    }
    return best ?? this.pickBehind(a);
  }

  /**
   * Nothing left to build on screen: go back for layers the reader scrolled past unbuilt
   * (above the viewport), so a straight read-through still ends fully shipped.
   */
  private pickBehind(a: Agent): Layer | null {
    let best: Layer | null = null;
    let bestD = Infinity;
    for (const l of this.layers) {
      if (l.state !== 'pending' || l.claimed || l.visible) continue;
      if (l.parent && l.parent.state !== 'built') continue;
      const r = l.el.getBoundingClientRect();
      if (r.top > window.innerHeight) break; // layers are in DOM order: everything from here on is ahead
      if (r.bottom > 0) continue; // only what's behind us; what's ahead gets built when it scrolls in
      const d = Math.hypot(r.left + window.scrollX - a.x, r.top + window.scrollY - a.y);
      if (d < bestD) {
        bestD = d;
        best = l;
      }
    }
    return best;
  }

  private assign(a: Agent, layer: Layer) {
    layer.claimed = true;
    layer.state = 'active';
    layer.el.dataset.ls = 'active';
    layer.wire?.classList.add('is-claimed');
    a.layer = layer;
    a.mode = 'travel';
    const r = docRect(layer.el);
    const [tx, ty] = this.startPoint(layer, r);
    this.setPath(a, tx, ty, clamp(Math.hypot(tx - a.x, ty - a.y) / 1600, 0.26, 0.95));
    this.setIcon(a, 'arrow');
  }

  private startPoint(layer: Layer, r: Rect): [number, number] {
    if (layer.type === 'type') return [r.x, r.y + Math.min(r.h, 40) * 0.55];
    return [r.x, r.y];
  }

  private setPath(a: Agent, tx: number, ty: number, dur: number) {
    a.fx = a.lx;
    a.fy = a.ly;
    a.tx = tx;
    a.ty = ty;
    const dx = tx - a.fx;
    const dy = ty - a.fy;
    const bend = rand(-0.28, 0.28);
    a.cx = (a.fx + tx) / 2 - dy * bend;
    a.cy = (a.fy + ty) / 2 + dx * bend;
    a.t = 0;
    a.dur = dur;
  }

  private followPath(a: Agent, dt: number) {
    a.t = Math.min(1, a.t + dt / a.dur);
    const t = easeInOut(a.t);
    const u = 1 - t;
    a.lx = u * u * a.fx + 2 * u * t * a.cx + t * t * a.tx;
    a.ly = u * u * a.fy + 2 * u * t * a.cy + t * t * a.ty;
  }

  private wander(a: Agent) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const sy = window.scrollY;
    const tx = rand(vw * 0.06, vw * 0.94);
    const ty = sy + rand(vh * 0.14, vh * 0.86);
    this.setPath(a, tx, ty, rand(1.1, 2.2));
    a.wanderLeft = a.dur + rand(0.3, 1.6);
  }

  private offscreen(a: Agent) {
    const sy = window.scrollY;
    return a.ly < sy - 80 || a.ly > sy + window.innerHeight + 80;
  }

  private beginWork(a: Agent) {
    const layer = a.layer!;
    const r = a.rect ?? docRect(layer.el);
    a.mode = 'work';
    a.wt = 0;
    layer.wire?.remove();
    layer.wire = null;
    const color = a.def.color;
    a.sel = this.makeSel(color);
    if (layer.type === 'type') {
      this.setIcon(a, 'beam');
      a.wdur = layer.dur || clamp(layer.chars * layer.perChar, 260, layer.maxDur) / 1000;
      a.typed = 0;
      const caret = document.createElement('span');
      caret.className = 'sw-caret';
      caret.style.setProperty('--c', color);
      caret.appendChild(document.createElement('i'));
      a.caret = caret;
      a.sel.top.textContent = `${a.def.name} · typing`;
      this.setTyped(layer, 0, caret);
    } else {
      this.setIcon(a, 'cross');
      const size = Math.sqrt(r.w * r.h);
      a.wdur =
        layer.dur ||
        (layer.type === 'pop'
          ? 0.34
          : layer.type === 'media'
            ? 1.7
            : layer.type === 'frame'
              ? clamp(0.5 + size / 1700, 0.55, 1.1)
              : clamp(0.42 + size / 1400, 0.45, 1.15));
      a.sel.top.textContent = `${a.def.name} · ${layer.name}`;
      if (layer.type === 'media') {
        const scan = document.createElement('div');
        scan.className = 'sw-scan';
        a.sel.el.appendChild(scan);
        a.sel.scan = scan;
      }
    }
    this.placeSel(a.sel, { x: r.x, y: r.y, w: 2, h: 2 });
  }

  private work(a: Agent, dt: number) {
    const layer = a.layer!;
    const r = a.rect ?? docRect(layer.el);
    a.wt = Math.min(1, a.wt + (layer.visible ? dt : dt * 4) / a.wdur); // nobody's watching off-screen work
    const t = a.wt;
    const sel = a.sel!;

    if (layer.type === 'type') {
      const n = Math.round(t * layer.chars);
      if (n !== a.typed) {
        this.setTyped(layer, n, a.caret);
        a.typed = n;
      }
      this.placeSel(sel, { x: r.x - 3, y: r.y - 2, w: r.w + 6, h: r.h + 4 });
      sel.dim.textContent = `${Math.round(r.w)} × ${Math.round(r.h)}`;
      if (a.caretPt) {
        a.lx = a.caretPt.x + 5;
        a.ly = a.caretPt.y;
      }
    } else {
      const drawPart = layer.type === 'media' ? 0.42 : 1;
      const p = Math.min(1, t / drawPart);
      const e = layer.type === 'pop' ? easeOut(p) : easeInOut(p);
      const cw = r.w * e;
      const ch = r.h * e;
      this.placeSel(sel, { x: r.x, y: r.y, w: cw, h: ch });
      sel.dim.textContent = `${Math.round(cw)} × ${Math.round(ch)}`;
      a.lx = r.x + cw;
      a.ly = r.y + ch;
      if (layer.type === 'wipe' || layer.type === 'pop') {
        layer.el.style.clipPath = `inset(0 ${(1 - e) * 100}% ${(1 - e) * 100}% 0)`;
      } else if (layer.type === 'media' && t > drawPart) {
        const s = easeInOut((t - drawPart) / (1 - drawPart));
        layer.el.style.clipPath = `inset(0 0 ${(1 - s) * 100}% 0)`;
        if (sel.scan) sel.scan.style.transform = `translate3d(0,${s * r.h}px,0)`;
        this.setIcon(a, 'arrow');
        a.lx = r.x + r.w * 0.94;
        a.ly = r.y + s * r.h;
        sel.top.textContent = `${a.def.name} · scanning ${Math.round(s * 100)}%`;
      }
    }

    if (t >= 1) {
      this.reveal(layer, true, a.def.color);
      this.retireSel(a.sel);
      a.sel = null;
      a.caret?.remove();
      a.caret = null;
      a.caretPt = null;
      a.layer = null;
      a.mode = 'rest';
      a.restLeft = rand(0.08, 0.28);
      this.setIcon(a, 'arrow');
      this.checkComplete();
    }
  }

  /** Cancel an in-flight task and put its layer back in the queue. */
  private dropTask(a: Agent) {
    if (a.layer && a.layer.state !== 'built') {
      const layer = a.layer;
      if (layer.type === 'type') this.setTyped(layer, 0, null);
      layer.claimed = false;
      layer.state = 'pending';
      layer.el.dataset.ls = 'pending';
      if (layer.type !== 'frame' && layer.type !== 'type') layer.el.style.clipPath = 'inset(0 100% 100% 0)';
    }
    a.layer = null;
    a.caret?.remove();
    a.caret = null;
    a.caretPt = null;
    if (a.sel) a.sel.el.remove();
    a.sel = null;
    a.review = null;
    this.setIcon(a, 'arrow');
  }

  /** A quick green "review pass" box over something already built. */
  private startReview(a: Agent): boolean {
    const sy = window.scrollY;
    const vh = window.innerHeight;
    for (let tries = 0; tries < 6; tries++) {
      const l = this.layers[(Math.random() * this.layers.length) | 0];
      if (!l || l.state !== 'built' || !l.visible) continue;
      const r = docRect(l.el);
      if (r.w < 40 || r.h < 14 || r.y < sy || r.y + r.h > sy + vh) continue;
      a.mode = 'review';
      a.review = r;
      a.wt = -1; // travelling
      this.setPath(a, r.x, r.y, clamp(Math.hypot(r.x - a.x, r.y - a.y) / 1500, 0.3, 1));
      return true;
    }
    return false;
  }

  private stepReview(a: Agent, dt: number) {
    const r = a.review!;
    if (a.wt < 0) {
      this.followPath(a, dt);
      if (a.t >= 1) {
        a.wt = 0;
        a.wdur = 0.9;
        a.sel = this.makeSel(a.def.color, true);
        a.sel.top.textContent = a.def.name;
        a.sel.dim.textContent = a.def.check;
        this.setIcon(a, 'cross');
      }
      return;
    }
    a.wt = Math.min(1, a.wt + dt / a.wdur);
    const e = easeOut(Math.min(1, a.wt / 0.45));
    this.placeSel(a.sel!, { x: r.x - 2, y: r.y - 2, w: (r.w + 4) * e, h: (r.h + 4) * e });
    a.lx = r.x + r.w * e;
    a.ly = r.y + r.h * e;
    if (a.wt >= 1) {
      this.retireSel(a.sel);
      a.sel = null;
      a.review = null;
      a.mode = 'rest';
      a.restLeft = rand(0.6, 1.8);
      this.setIcon(a, 'arrow');
    }
  }

  /** After the build: cluster around the "SHIP IT" block when it is on screen. */
  private flockTarget(a: Agent, now: number): [number, number] | null {
    if (!this.homeEl) return null;
    const home = this.homeEl.getBoundingClientRect();
    if (home.bottom < 0 || home.top > window.innerHeight) return null;
    // gather in a loose diagonal cluster to the left of the orange dot
    const anchor = (this.homeEl.querySelector('.ship-dot') ?? this.homeEl).getBoundingClientRect();
    const i = this.agents.indexOf(a);
    const col = i % 3;
    const row = Math.floor(i / 3);
    const time = now / 1000;
    const ox = -230 + col * 70 + row * 18 + Math.sin(time * 0.9 + a.seed) * 9;
    const oy = -96 + row * 26 + col * 7 + Math.cos(time * 1.1 + a.seed) * 6;
    return [anchor.left + window.scrollX + ox, anchor.top + window.scrollY + oy];
  }

  /* ───────────────────────── main loop ───────────────────────── */

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    const realDt = Math.min(0.1, Math.max(0, (now - this.last) / 1000)); // spring is substepped, so slow frames are safe
    this.last = now;
    if (this.paused || !this.world) return;
    const dt = realDt * this.speed;

    // Phase A — reads (one layout per frame)
    for (const a of this.agents) {
      a.rect = a.layer ? docRect(a.layer.el) : null;
      if (a.caret && a.caret.isConnected) {
        const cr = a.caret.getBoundingClientRect();
        a.caretPt = { x: cr.left + window.scrollX, y: cr.top + window.scrollY + cr.height * 0.55 };
      }
    }
    this.assignments.length = 0;
    if (!this.complete) {
      for (const a of this.agents) {
        if (a.mode !== 'idle') continue;
        a.pickCooldown -= realDt;
        if (a.pickCooldown > 0) continue;
        a.pickCooldown = 0.08;
        const layer = this.pick(a, now);
        if (layer) {
          layer.claimed = true; // reserve so the next agent picks something else
          this.assignments.push([a, layer]);
        }
      }
    }

    // Phase B — writes
    for (const [a, layer] of this.assignments) this.assign(a, layer);

    for (const a of this.agents) {
      switch (a.mode) {
        case 'idle': {
          const flock = this.complete ? this.flockTarget(a, now) : null;
          if (flock) {
            a.lx += (flock[0] - a.lx) * Math.min(1, realDt * 2.4);
            a.ly += (flock[1] - a.ly) * Math.min(1, realDt * 2.4);
            break;
          }
          if (this.cursorsOn && Math.random() < realDt * (a.def.role === 'review' ? 0.35 : 0.12) && this.startReview(a)) break;
          a.wanderLeft -= dt;
          if (a.wanderLeft <= 0 || this.offscreen(a)) this.wander(a);
          this.followPath(a, dt);
          break;
        }
        case 'travel': {
          const layer = a.layer!;
          if (a.rect) [a.tx, a.ty] = this.startPoint(layer, a.rect);
          this.followPath(a, dt);
          if (a.t >= 1) this.beginWork(a);
          break;
        }
        case 'work':
          this.work(a, dt);
          break;
        case 'review':
          this.stepReview(a, dt);
          break;
        case 'rest': {
          a.restLeft -= dt;
          if (a.restLeft <= 0) {
            a.mode = 'idle';
            a.wanderLeft = 0;
            a.pickCooldown = 0;
          }
          break;
        }
      }

      // spring the visible cursor toward its lead point
      // (fixed 1/120 s substeps keep the stiff spring stable on slow frames)
      const k = a.mode === 'work' ? 560 : 230;
      const c = 2 * Math.sqrt(k) * 0.8;
      for (let rem = realDt; rem > 1e-6; rem -= SPRING_STEP) {
        const h = Math.min(rem, SPRING_STEP);
        a.vx += ((a.lx - a.x) * k - a.vx * c) * h;
        a.vy += ((a.ly - a.y) * k - a.vy * c) * h;
        a.x += a.vx * h;
        a.y += a.vy * h;
      }
      // a little life even when parked
      const jx = a.mode === 'rest' || a.mode === 'idle' ? Math.sin(now / 700 + a.seed) * 1.2 : 0;
      const jy = a.mode === 'rest' || a.mode === 'idle' ? Math.cos(now / 900 + a.seed) * 1.2 : 0;
      a.el.style.transform = `translate3d(${(a.x + jx).toFixed(1)}px,${(a.y + jy).toFixed(1)}px,0)`;
    }

    this.layout();
    if (this.tour) this.stepTour(now);
  };

  private stepTour(now: number) {
    if (now - this.lastTour < 1700 / this.speed) return;
    const busy = this.layers.some(
      (l) => l.visible && (l.state === 'active' || (l.state === 'pending' && (!l.parent || l.parent.state === 'built'))),
    );
    if (busy) return;
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    if (window.scrollY >= maxY - 4) {
      this.setTour(false);
      return;
    }
    this.lastTour = now;
    this.opts.scrollTo(Math.min(maxY, window.scrollY + window.innerHeight * 0.62));
  }

  /* ───────────────────────── events ───────────────────────── */

  private onResize = () => {
    window.clearTimeout(this.resizeTimer);
    this.resizeTimer = window.setTimeout(() => this.layout(true), 140);
  };

  private onUserScroll = (e: Event) => {
    // a tap on a control is a click, not the user taking over the scroll
    if (e.type === 'touchstart' && closestIn(e.target, '.pill, button, a')) return;
    if (this.tour && e.isTrusted) this.cancelTour();
  };

  /** Keyboard users tabbing onto an unbuilt link or button get it (and its parents) built at once. */
  private onFocus = (e: FocusEvent) => {
    const t = e.target;
    if (this.complete || !(t instanceof Element)) return;
    let hit = false;
    for (const layer of this.layers) {
      if (layer.state === 'built' || !layer.el.contains(t)) continue;
      for (const a of this.agents) {
        if (a.layer !== layer) continue;
        this.dropTask(a);
        a.mode = 'rest';
        a.restLeft = rand(0.1, 0.4);
      }
      this.reveal(layer, false);
      hit = true;
    }
    if (hit) this.checkComplete();
  };

  private onKey = (e: KeyboardEvent) => {
    // Space on a focused button presses it; it doesn't scroll
    if (e.key === ' ' && closestIn(e.target, 'button, input, textarea, select')) return;
    if (this.tour && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) this.cancelTour();
  };

  private cancelTour() {
    this.setTour(false);
    this.opts.stopScroll?.();
  }
}

function closestIn(target: EventTarget | null, selector: string): boolean {
  return target instanceof Element && !!target.closest(selector);
}

function defaultName(type: LType, el: HTMLElement): string {
  if (type === 'type') return /^H[1-3]$/.test(el.tagName) ? 'Heading' : 'Text';
  if (type === 'media') return 'Image';
  if (type === 'frame') return 'Frame';
  if (type === 'pop') return el.tagName === 'A' || el.tagName === 'BUTTON' ? 'Button' : 'Chip';
  return 'Block';
}

/* ───────────────────────── singleton ───────────────────────── */

let current: SwarmEngine | null = null;

export function createEngine(opts: EngineOptions) {
  current?.destroy();
  current = new SwarmEngine(opts);
  return current;
}

export function getEngine() {
  return current;
}

export function destroyEngine() {
  current?.destroy();
  current = null;
}

