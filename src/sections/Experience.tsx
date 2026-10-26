import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { experience } from '../data/content';
import { SectionHeading } from '../components/ui';

gsap.registerPlugin(ScrollTrigger);

export function Experience() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // the timeline spine draws itself as you scroll through the section
      gsap.from('.timeline-spine', {
        scaleY: 0,
        transformOrigin: 'top',
        ease: 'none',
        scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 70%', scrub: true },
      });
      gsap.utils.toArray<HTMLElement>('.timeline-item').forEach((item) => {
        gsap.from(item, { x: -30, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: item, start: 'top 82%' } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" ref={root}>
      <SectionHeading index="04" kicker="TIMELINE" title="Experience" />
      <ol className="timeline">
        <span className="timeline-spine" aria-hidden="true" />
        {experience.map((e) => (
          <li className="timeline-item" key={e.role + e.org}>
            <span className="timeline-node" aria-hidden="true" />
            <div className="timeline-head">
              <h3 className="display">{e.role}</h3>
              <span className="timeline-org">{e.org}</span>
              <span className="timeline-date kicker">{e.date}</span>
            </div>
            <ul className="timeline-points">
              {e.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            {e.stack.length > 0 && <p className="timeline-stack kicker">{e.stack.join(' · ')}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
