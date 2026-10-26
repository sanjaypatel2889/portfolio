import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { archive, socials } from '../data/content';
import { SectionHeading } from '../components/ui';

// filter tabs come straight from the categories used in content.ts
const FILTERS = ['All', ...new Set(archive.map((a) => a.category))];

export function Archive() {
  const [filter, setFilter] = useState('All');
  const grid = useRef<HTMLDivElement>(null);
  const items = filter === 'All' ? archive : archive.filter((a) => a.category === filter);
  const github = socials.find((s) => s.label === 'GITHUB');

  // re-stagger the cards whenever the filter changes
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.archive-card', { y: 20, opacity: 0, duration: 0.5, stagger: 0.04, ease: 'power2.out' });
    }, grid);
    return () => ctx.revert();
  }, [filter]);

  return (
    <section id="archive">
      <SectionHeading index="03" kicker="MORE BUILDS" title="Archive" />
      <div className="filters" role="tablist" aria-label="Filter projects">
        {FILTERS.map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} className={`filter ${filter === f ? 'is-active' : ''}`} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>
      <div className="archive-grid" ref={grid}>
        {items.map((a) => (
          <a className="archive-card" key={a.name} href={a.href} target="_blank" rel="noreferrer">
            <h3>{a.name}</h3>
            <p>{a.desc}</p>
            <span className="archive-foot kicker">
              {a.lang} <span aria-hidden="true">↗</span>
            </span>
          </a>
        ))}
      </div>
      {github && (
        <a className="archive-all kicker" href={github.href} target="_blank" rel="noreferrer">
          ALL REPOSITORIES ON GITHUB ↗
        </a>
      )}
    </section>
  );
}
