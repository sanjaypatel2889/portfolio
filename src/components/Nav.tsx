import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '../data/content';
import { scrollToTarget } from '../lib/scrollState';

gsap.registerPlugin(ScrollTrigger);

const LINKS = [
  { label: 'WORK', target: '#work' },
  { label: 'ARCHIVE', target: '#archive' },
  { label: 'EXPERIENCE', target: '#experience' },
  { label: 'CONTACT', target: '#contact' },
];

export function Nav({ onPalette }: { onPalette: () => void }) {
  const progress = useRef<HTMLDivElement>(null);

  // top progress bar scrubbed to overall page scroll
  useEffect(() => {
    const tween = gsap.to(progress.current, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <header className="nav">
      <div className="nav-progress" ref={progress} />
      <button className="nav-logo" onClick={() => scrollToTarget('#top')} aria-label="Back to top">
        <span className="nav-logo-mark" aria-hidden="true">⬡</span>
        {profile.initials}
        <span className="blink">_</span>
      </button>
      <nav className="nav-links" aria-label="Sections">
        {LINKS.map((l) => (
          <button key={l.target} onClick={() => scrollToTarget(l.target)}>
            {l.label}
          </button>
        ))}
      </nav>
      <div className="nav-right">
        {profile.resume && (
          <a className="nav-resume" href={profile.resume} target="_blank" rel="noreferrer">
            RESUME ↗
          </a>
        )}
        <button className="nav-cmd" onClick={onPalette} title="Command menu (Ctrl+K)" aria-label="Open command menu">
        <span className="nav-cmd-key">⌘K</span>
          <span className="nav-cmd-menu">MENU</span>
        </button>
      </div>
    </header>
  );
}
