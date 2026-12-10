import { bigStat, stackRow, timeline } from '../data/content';

export function Record() {
  return (
    <section id="record" className="section record">
      <p className="eyebrow" data-l="type" data-name="Eyebrow">
        Stack I ship with
      </p>
      <div className="marquee" data-l="wipe" data-name="Stack row" data-dur="1.2">
        <div className="marquee-track">
          {[...stackRow, ...stackRow].map((s, i) => (
            <span key={i} aria-hidden={i >= stackRow.length}>
              {s}
              <i aria-hidden="true">●</i>
            </span>
          ))}
        </div>
      </div>

      <div className="record-grid">
        <div className="record-left">
          <p className="eyebrow" data-l="type" data-name="Eyebrow">
            Track record
          </p>
          <h2 className="display">
            <span data-l="type" data-speed="slow" data-name="Heading">
              Built fast.
            </span>
            <br />
            <span className="accent" data-l="type" data-speed="slow" data-name="Heading">
              Shipped real.
            </span>
          </h2>
          <div className="big-stat">
            <b data-l="type" data-speed="slow" data-name="Stat">
              {bigStat.value}
              <em>.</em>
            </b>
            <p data-l="type" data-speed="fast">
              {bigStat.label}
            </p>
          </div>
        </div>

        <ol className="timeline">
          {timeline.map((t) => (
            <li key={t.role} className="tl-row" data-l="frame" data-name="Entry">
              <div>
                <h3 data-l="type">{t.role}</h3>
                <p className="tl-org" data-l="type" data-speed="fast">
                  {t.org}
                </p>
                <p className="tl-detail" data-l="type" data-speed="fast">
                  {t.detail}
                </p>
              </div>
              <span className="tl-date" data-l="type" data-speed="slow">
                {t.date}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
