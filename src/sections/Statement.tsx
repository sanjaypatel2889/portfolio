import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { statement, stats } from '../data/content';
import { StatCounter } from '../components/ui';

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Pinned section: the statement lights up word by word as you scroll, then stats rise in. */
export function Statement() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduced) return;
      const split = new SplitText('.statement-text', { type: 'words' });
      gsap
        .timeline({
          scrollTrigger: { trigger: root.current, start: 'top top', end: '+=130%', pin: '.statement-pin', scrub: 0.5 },
        })
        .from(split.words, { opacity: 0.12, stagger: 0.06, ease: 'none' })
        .from('.stats', { y: 40, opacity: 0, duration: 1.2, ease: 'power2.out' }, '>-0.4');
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="about" className="statement" ref={root}>
      <div className="statement-pin">
        <p className="kicker">01 // ABOUT</p>
        <p className="statement-text">{statement}</p>
        <div className="stats">
          {stats.map((s) => (
            <StatCounter key={s.label} value={s.value} suffix={s.suffix} label={s.label} />
          ))}
        </div>
      </div>
    </section>
  );
}
