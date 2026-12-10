import { heroStats, profile } from '../data/content';
import { scrollToHash } from '../hooks/useLenis';

export function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero-bg" data-l="wipe" data-name="Backdrop" data-dur="1.3" aria-hidden="true">
        PORTFOLIO
      </div>

      <div className="hero-photo" data-l="media" data-name="Portrait">
        <img
          src={profile.portrait}
          alt={`${profile.firstName} ${profile.lastName}`}
          width={800}
          height={800}
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.src.endsWith(profile.portraitFallback)) {
              img.src = profile.portraitFallback;
              img.classList.add('is-fallback');
            }
          }}
        />
      </div>

      <div className="hero-copy">
        <p className="hero-hello" data-l="type" data-speed="slow" data-name="Greeting">
          Hello, I&rsquo;m
        </p>
        <h1 className="hero-name">
          <span data-l="type" data-speed="slow" data-name="Display">
            {profile.firstName}
          </span>
          <span data-l="type" data-speed="slow" data-name="Display">
            {profile.lastName}
            <em>.</em>
          </span>
        </h1>
        <p className="hero-role" data-l="type" data-speed="slow" data-name="Role">
          {profile.roleLines[0]}
          <br />
          {profile.roleLines[1]}
        </p>
        <p className="hero-tag" data-l="type" data-speed="fast" data-name="Intro">
          {profile.tagline}
        </p>
        <a
          className="btn"
          href="#work"
          data-l="pop"
          data-name="CTA"
          onClick={(e) => {
            e.preventDefault();
            scrollToHash('#work');
          }}
        >
          View work <span aria-hidden="true">↗</span>
        </a>
        <p className="hero-meta" data-l="type" data-name="Meta">
          Based in {profile.city} · {profile.availability}
        </p>
      </div>

      <ul className="hero-stats" aria-label="Highlights">
        {heroStats.map((s) => (
          <li key={s.label} data-l="pop" data-name="Stat">
            <b>{s.value}</b>
            <span>{s.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
