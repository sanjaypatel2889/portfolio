import { archive } from '../data/content';

export function Archive() {
  return (
    <section className="section archive" aria-labelledby="archive-title">
      <div className="archive-head">
        <p className="eyebrow" data-l="type" data-name="Eyebrow">
          Archive
        </p>
        <h2 id="archive-title" className="display display-sm">
          <span data-l="type" data-speed="slow" data-name="Heading">
            More builds.
          </span>
        </h2>
      </div>
      <ul className="arch-list">
        {archive.map((a) => (
          <li key={a.name} className="arch-row" data-l="frame" data-name="Row">
            <a href={a.href} target="_blank" rel="noreferrer">
              <span className="arch-name" data-l="type">
                {a.name}
              </span>
              <span className="arch-desc" data-l="type" data-speed="fast">
                {a.desc}
              </span>
              <span className="arch-lang" data-l="type" data-speed="fast">
                {a.lang}
              </span>
              <span className="arch-cat" data-l="pop" data-name="Tag">
                {a.category} <span aria-hidden="true">↗</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
