import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects } from '../data/content';
import { Magnetic, Scramble, SectionHeading } from '../components/ui';

gsap.registerPlugin(ScrollTrigger);

/** Flagship projects as sticky cards that stack; each recedes as the next arrives. */
export function Work() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const modules = gsap.utils.toArray<HTMLElement>('.module');
      modules.forEach((mod, i) => {
        const card = mod.querySelector('.module-card');
        // the card itself stays opaque (it covers the one below); only its contents fade in
        gsap.from(card, { y: 60, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: mod, start: 'top 78%' } });
        gsap.from(card?.children ?? [], {
          opacity: 0,
          y: 20,
          stagger: 0.05,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: { trigger: mod, start: 'top 78%' },
        });
        if (i === modules.length - 1) return;
        // scale + brightness only, never opacity, so the card underneath stays readable
        gsap.fromTo(
          card,
          { scale: 1, filter: 'brightness(1)' },
          {
            scale: 0.965,
            filter: 'brightness(0.8)',
            transformOrigin: 'center top',
            ease: 'none',
            scrollTrigger: { trigger: modules[i + 1], start: 'top 85%', end: 'top 12%', scrub: true },
          },
        );
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="work" ref={root}>
      <SectionHeading index="02" kicker="FLAGSHIP WORK" title="Projects" />
      <div className="modules">
        {projects.map((p, i) => (
          <article className="module" key={p.id}>
            <div className="module-card">
              <span className="module-index display" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <header className="module-head">
                <span className="module-tags">
                  <span className="tag">{p.tag}</span>
                  {p.award && <span className="tag tag-award">{p.award}</span>}
                </span>
                <div className="module-links">
                  {p.github && (
                    <Magnetic strength={0.25}>
                      <a className="btn btn-sm" href={p.github} target="_blank" rel="noreferrer">
                        GITHUB ↗
                      </a>
                    </Magnetic>
                  )}
                  {p.live && (
                    <Magnetic strength={0.25}>
                      <a className="btn btn-sm btn-primary" href={p.live} target="_blank" rel="noreferrer">
                        LIVE ↗
                      </a>
                    </Magnetic>
                  )}
                </div>
              </header>
              <h3 className="display module-name">
                <Scramble text={p.name} />
              </h3>
              <p className="module-problem">{p.problem}</p>
              <ul className="module-metrics">
                {p.metrics.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
              <footer className="module-stack kicker">{p.stack.join(' · ')}</footer>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
