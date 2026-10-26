import type Lenis from 'lenis';

/**
 * Mutable singleton shared by the DOM scroll (Lenis) and the 3D scene.
 * Written on every scroll / mouse event, read every frame in useFrame —
 * deliberately not React state so it never triggers re-renders.
 */
export const scrollState = {
  /** 0..1 across the whole page */
  progress: 0,
  /** smoothed scroll velocity, roughly -1..1 */
  velocity: 0,
  /** normalized cursor position, -1..1 */
  mouseX: 0,
  mouseY: 0,
};

let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

/** Scrolls to a selector through Lenis when it is active, natively otherwise. */
export function scrollToTarget(target: string) {
  const el = document.querySelector<HTMLElement>(target);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView({ behavior: 'smooth' });
}
