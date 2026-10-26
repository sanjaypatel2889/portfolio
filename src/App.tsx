import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenis } from './hooks/useLenis';
import { usePerfTier } from './hooks/usePerfTier';
import { Preloader } from './components/Preloader';
import { Cursor } from './components/Cursor';
import { Nav } from './components/Nav';
import { CommandPalette } from './components/CommandPalette';
import { Hero } from './sections/Hero';
import { Statement } from './sections/Statement';
import { Work } from './sections/Work';
import { Archive } from './sections/Archive';
import { Experience } from './sections/Experience';
import { Skills } from './sections/Skills';
import { Contact } from './sections/Contact';

gsap.registerPlugin(ScrollTrigger);

// three.js is the heaviest chunk: load it in parallel so text never waits on WebGL
const Scene = lazy(() => import('./three/Scene').then((m) => ({ default: m.Scene })));

export default function App() {
  const perf = usePerfTier();
  const [ready, setReady] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useLenis(!perf.reduced);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // layout settles once fonts load and the preloader leaves; re-measure scroll triggers then
  useEffect(() => {
    if (ready) ScrollTrigger.refresh();
  }, [ready]);

  const onPreloaded = useCallback(() => {
    document.fonts.ready.then(() => setReady(true));
  }, []);

  return (
    <>
      <Preloader reduced={perf.reduced} onDone={onPreloaded} />
      <Suspense fallback={null}>
        <Scene perf={perf} />
      </Suspense>
      <Cursor />
      <Nav onPalette={() => setPaletteOpen(true)} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <main className="site">
        <Hero ready={ready} />
        <Statement />
        <Work />
        <Archive />
        <Experience />
        <Skills />
        <Contact />
      </main>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
