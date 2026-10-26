import { skills } from '../data/content';
import { Marquee, SectionHeading } from '../components/ui';

export function Skills() {
  const all = skills.flatMap((s) => s.items);

  return (
    <section id="skills">
      <SectionHeading index="05" kicker="TOOLKIT" title="Skills" />
      <div className="skill-rows">
        {skills.map((row) => (
          <div className="skill-row" key={row.label}>
            <span className="skill-label kicker">{row.label}</span>
            <p className="skill-items display">
              {row.items.map((item, i) => (
                <span key={item}>
                  {item}
                  {i < row.items.length - 1 && <span className="skill-sep"> / </span>}
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
      <Marquee items={all} className="skills-marquee" duration={40} />
    </section>
  );
}
