import { useCallback, useLayoutEffect, useMemo } from 'react';
import { useLenis, scrollToY, stopScroll } from './hooks/useLenis';
import { createEngine, destroyEngine, getEngine } from './swarm/engine';
import { swarmStore } from './swarm/store';
import { Preloader } from './components/Preloader';
import { Nav } from './components/Nav';
import { ControlPill } from './components/ControlPill';
import { SectionIndex } from './components/SectionIndex';
import { Hero } from './sections/Hero';
import { Work } from './sections/Work';
import { Archive } from './sections/Archive';
import { Record } from './sections/Record';
import { About } from './sections/About';
import { Contact, Footer } from './sections/Contact';

export default function App() {
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useLenis(!reduced);

  // hide every layer before the first paint, so the page never flashes fully built
  useLayoutEffect(() => {
    const root = document.getElementById('root')!;
    const engine = createEngine({
      root,
      agentCount: window.innerWidth < 760 ? 6 : 12,
      scrollTo: scrollToY,
      stopScroll,
    });
    engine.prepare();
    if (reduced) {
      engine.skip();
      swarmStore.set({ phase: 'off' });
    }
    return () => destroyEngine();
  }, [reduced]);

  const onBooted = useCallback(
    (spawn: { x: number; y: number }[]) => {
      if (!reduced) getEngine()?.start(spawn);
    },
    [reduced],
  );

  return (
    <>
      <div className="sw-grid" aria-hidden="true" />
      <div className="edge-line" aria-hidden="true" />
      <Preloader reduced={reduced} onDone={onBooted} />
      <SectionIndex />
      <Nav />
      <main className="site">
        <Hero />
        <Work />
        <Archive />
        <Record />
        <About />
        <Contact />
      </main>
      <Footer />
      <ControlPill />
    </>
  );
}
