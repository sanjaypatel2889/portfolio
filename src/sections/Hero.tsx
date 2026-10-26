import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { profile, socials } from '../data/content';
import { scrollToTarget } from '../lib/scrollState';
import { Magnetic } from '../components/ui';

gsap.registerPlugin(ScrollTrigger, SplitText);

function localTime() {
  return new Date().toLocaleTimeString('en-IN', {
    timeZone: profile.timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [time, setTime] = useState(localTime);

  useEffect(() => {
    const id = window.setInterval(() => setTime(localTime()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useLayoutEffect(() => {
    if (!ready) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      gsap.set('.hero-inner', { autoAlpha: 1 });
      if (reduced) return;

      // letters rise up from behind each line's overflow mask
      const split = new SplitText('.hero-line', { type: 'chars' });
      gsap
        .timeline()
        .from(split.chars, { yPercent: 115, duration: 1.05, stagger: 0.03, ease: 'power4.out' })
        .from('.hero-portrait', { clipPath: 'inset(100% 0 0 0)', duration: 1.1, ease: 'power4.inOut' }, 0.15)
        .from('.hero-strap > *, .hero-actions > *', { y: 26, autoAlpha: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out' }, '-=0.7')
        .from('.hero-meta, .hero-kicker', { autoAlpha: 0, duration: 0.8 }, '-=0.35');

      // hero drifts up and fades as you scroll away
      gsap.to('.hero-inner', {
        yPercent: -14,
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom 45%', scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section id="top" className="hero" ref={root}>
      <span className="hero-watermark" aria-hidden="true">
        {profile.lastName}
      </span>
      <div className="hero-inner">
        <div className="hero-left">
          <p className="kicker hero-kicker">
            PORTFOLIO / {new Date().getFullYear()} · {profile.city} · {time} {profile.timeZoneLabel}
          </p>
          <h1 className="display hero-name">
            <span className="hero-mask">
              <span className="hero-line">{profile.firstName}</span>
            </span>
            <span className="hero-mask">
              <span className="hero-line hero-line-outline">{profile.lastName}</span>
            </span>
          </h1>
          <div className="hero-strap">
            <span className="hero-role">{profile.role}</span>
            <p className="hero-tagline">{profile.tagline}</p>
          </div>
          <div className="hero-actions">
            <Magnetic>
              <button className="btn btn-primary" onClick={() => scrollToTarget('#work')}>
                VIEW WORK ↓
              </button>
            </Magnetic>
            {socials.map((s) => (
              <a key={s.label} className="btn" href={s.href} target="_blank" rel="noreferrer">
                {s.label} ↗
              </a>
            ))}
            {profile.resume && (
              <a className="btn" href={profile.resume} target="_blank" rel="noreferrer">
                RESUME ↗
              </a>
            )}
          </div>
          <div className="hero-meta">
            <span className="hero-avail kicker">
              <span className="hero-avail-dot" aria-hidden="true" />
              {profile.availability}
            </span>
          </div>
        </div>

        {profile.portrait && (
          <figure className="hero-portrait">
            <img src={profile.portrait} alt={`Portrait of ${profile.firstName} ${profile.lastName}`} />
            <figcaption className="kicker">
              {profile.initials} · {profile.role}
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
