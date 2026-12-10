import { useEffect, useRef, useState } from 'react';
import { AGENTS } from '../swarm/agents';
import { profile } from '../data/content';

interface Props {
  reduced: boolean;
  /** called with the viewport position of each agent dot, so cursors spawn from the ring */
  onDone: (spawn: { x: number; y: number }[]) => void;
}

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

function loadImage(src: string) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });
}

/** "BOOTING AGENTS 12/12" — each agent's dot lights up on the ring, then the swarm launches. */
export function Preloader({ reduced, onDone }: Props) {
  const count = window.innerWidth < 760 ? 6 : 12;
  const [lit, setLit] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(reduced);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) {
      onDone([]);
      return;
    }
    let cancelled = false;
    const assets = Promise.race([Promise.all([document.fonts.ready, loadImage(profile.portrait)]), wait(3000)]);
    (async () => {
      for (let i = 1; i <= count; i++) {
        await wait(i === 1 ? 260 : 85);
        if (cancelled) return;
        setLit(i);
      }
      await Promise.all([assets, wait(260)]);
      if (cancelled) return;
      const dots = ringRef.current ? Array.from(ringRef.current.querySelectorAll<HTMLElement>('.pl-dot')) : [];
      const spawn = dots.map((d) => {
        const r = d.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      setLeaving(true);
      onDone(spawn);
      window.setTimeout(() => !cancelled && setGone(true), 750);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;

  return (
    <div className={`preloader${leaving ? ' is-leaving' : ''}`} role="status" aria-live="polite">
      <div className="pl-center">
        <div className="pl-ring" ref={ringRef}>
          {AGENTS.slice(0, count).map((a, i) => {
            const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
            return (
              <span
                key={a.name}
                className={`pl-dot${i < lit ? ' is-lit' : ''}`}
                style={{
                  ['--c' as string]: a.color,
                  transform: `translate(${Math.cos(angle) * 46}px, ${Math.sin(angle) * 46}px)`,
                }}
              />
            );
          })}
          <span className="pl-logo">{profile.initial}</span>
        </div>
        <p className="pl-label">
          BOOTING AGENTS{' '}
          <b>
            {String(lit).padStart(2, '0')}/{String(count).padStart(2, '0')}
          </b>
        </p>
        <p className="pl-agent">{lit > 0 ? `${AGENTS[lit - 1].name.toLowerCase()}.agent — online` : 'spawning swarm…'}</p>
      </div>
      <div className="pl-foot">
        <span>
          © {profile.year} {profile.firstName} {profile.lastName}
        </span>
        <span>BUILT BY AN AGENT SWARM · {profile.city.toUpperCase()}</span>
      </div>
    </div>
  );
}
