import { projects, workIntro, workStats } from '../data/content';

export function Work() {
  return (
    <section id="work" className="section work">
      <div className="sec-head">
        <div>
          <p className="eyebrow" data-l="type" data-name="Eyebrow">
            Selected work
          </p>
          <h2 className="display">
            <span data-l="type" data-speed="slow" data-name="Heading">
              Work that
            </span>
            <br />
            <span className="accent" data-l="type" data-speed="slow" data-name="Heading">
              ships.
            </span>
          </h2>
        </div>
        <div className="sec-aside">
          <p data-l="type" data-speed="fast">
            {workIntro}
          </p>
          <ul className="stat-row">
            {workStats.map((s) => (
              <li key={s.label} data-l="pop" data-name="Stat">
                <b>{s.value}</b>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="cards">
        {projects.map((p, i) => (
          <article key={p.id} className="card" data-l="frame" data-name={p.name}>
            <div className="card-top">
              <span className="card-num" data-l="type" data-speed="slow">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="card-meta" data-l="type" data-speed="fast">
                {p.tag} · {p.meta}
              </span>
            </div>
            <h3 className="card-title" data-l="type" data-speed="slow">
              {p.name}
            </h3>
            <p className="card-sum" data-l="type" data-speed="fast">
              {p.summary}
            </p>
            <ul className="card-points">
              {p.points.map((pt) => (
                <li key={pt} data-l="type" data-speed="fast">
                  {pt}
                </li>
              ))}
            </ul>
            <div className="card-foot">
              <ul className="chips" aria-label="Stack">
                {p.stack.map((s) => (
                  <li key={s} data-l="pop" data-name="Chip">
                    {s}
                  </li>
                ))}
              </ul>
              <div className="card-links">
                {p.live && (
                  <a href={p.live} target="_blank" rel="noreferrer" data-l="pop" data-name="Link">
                    Live ↗
                  </a>
                )}
                {p.github && (
                  <a href={p.github} target="_blank" rel="noreferrer" data-l="pop" data-name="Link">
                    Code ↗
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
