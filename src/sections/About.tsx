import { about, profile } from '../data/content';

export function About() {
  return (
    <section id="about" className="section about">
      <p className="eyebrow" data-l="type" data-name="Eyebrow">
        About
      </p>
      <h2 className="display">
        <span data-l="type" data-speed="slow" data-name="Heading">
          Not just models.
        </span>
        <br />
        <span className="accent" data-l="type" data-speed="slow" data-name="Heading">
          AI that ships.
        </span>
      </h2>

      <div className="about-intro">
        {about.intro.map((p) => (
          <p key={p} data-l="type" data-speed="fast">
            {p}
          </p>
        ))}
      </div>

      <div className="about-grid">
        <div className="about-skills">
          <p className="eyebrow eyebrow-muted" data-l="type">
            Education &amp; skills
          </p>
          <h3 className="about-edu" data-l="type">
            {about.education.title}
          </h3>
          <p className="muted" data-l="type" data-speed="fast">
            {about.education.detail}
          </p>
          <dl className="skill-table">
            {about.skillRows.map((r) => (
              <div key={r.label} className="skill-row" data-l="frame" data-name="Row">
                <dt data-l="type">{r.label}</dt>
                <dd data-l="type" data-speed="fast">
                  {r.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="about-how">
          <p className="eyebrow eyebrow-muted" data-l="type">
            How I work
          </p>
          <ol>
            {about.howIWork.map((h, i) => (
              <li key={h.title} data-l="frame" data-name="Step">
                <span className="how-num" data-l="type" data-speed="slow">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 data-l="type">{h.title}</h3>
                  <p data-l="type" data-speed="fast">
                    {h.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <figure className="quote-card" data-l="frame" data-name="Quote">
          <blockquote data-l="type" data-speed="slow">
            {about.quote}
          </blockquote>
          <figcaption data-l="type">— {profile.firstName.charAt(0) + profile.firstName.slice(1).toLowerCase()}</figcaption>
        </figure>
      </div>
    </section>
  );
}
