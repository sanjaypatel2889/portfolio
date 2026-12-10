import { useEffect } from 'react';
import Lenis from 'lenis';

let lenis: Lenis | null = null;

/** Smooth scrolling. Skipped entirely with reduced motion (native scroll is used instead). */
export function useLenis(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    if (import.meta.env.DEV) (window as unknown as { __lenis: Lenis }).__lenis = lenis;
    let id = 0;
    const raf = (t: number) => {
      lenis?.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis?.destroy();
      lenis = null;
    };
  }, [enabled]);
}

export function scrollToY(y: number, immediate = false) {
  if (lenis) lenis.scrollTo(y, { immediate, duration: 1.3 });
  else window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
}

/** Stop a programmatic smooth scroll mid-flight and hand control back to native/user scrolling. */
export function stopScroll() {
  if (!lenis) return;
  lenis.stop(); // stop() + start() = reset the animation without leaving Lenis stopped
  lenis.start();
}

export function scrollToHash(hash: string) {
  const el = document.querySelector<HTMLElement>(hash);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -20, duration: 1.3 });
  else el.scrollIntoView({ behavior: 'smooth' });
}
