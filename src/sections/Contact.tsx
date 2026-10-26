import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { profile, socials } from '../data/content';
import { scrollToTarget } from '../lib/scrollState';
import { Magnetic } from '../components/ui';

gsap.registerPlugin(ScrollTrigger, SplitText);

function clock() {
  return new Date().toLocaleTimeString('en-IN', { timeZone: profile.timeZone, hour: '2-digit', minute: '2-digit', hour12: false });
}

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const [time, setTime] = useState(clock);
  const ctaHref = profile.bookingLink || `mailto:${profile.email}`;

  useEffect(() => {
    const id = window.setInterval(() => setTime(clock()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      const split = new SplitText('.contact-cta-text', { type: 'chars' });
      gsap.from(split.chars, {
        yPercent: 110,
        stagger: 0.03,
        duration: 0.9,
        ease: 'power4.out',
        scrollTrigger: { trigger: root.current, start: 'top 65%' },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="contact" className="contact" ref={root}>
      <p className="kicker">06 // CONTACT</p>
      <Magnetic strength={0.12}>
        <a className="contact-cta display" href={ctaHref} target={profile.bookingLink ? '_blank' : undefined} rel="noreferrer">
          <span className="hero-mask">
            <span className="contact-cta-text">LET'S BUILD</span>
          </span>
          <span className="contact-arrow" aria-hidden="true">→</span>
        </a>
      </Magnetic>
      <p className="contact-note">{profile.contactNote}</p>
      <div className="contact-actions">
        {profile.resume && (
          <Magnetic>
            <a className="btn btn-primary btn-lg" href={profile.resume} target="_blank" rel="noreferrer">
              VIEW RESUME ↗
            </a>
          </Magnetic>
        )}
        <Magnetic>
          <a className="btn btn-lg" href={`mailto:${profile.email}`}>
            EMAIL ME
          </a>
        </Magnetic>
      </div>

      <footer className="footer">
        <div className="footer-links">
          {socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
              {s.label}
            </a>
          ))}
          <a href={`mailto:${profile.email}`}>EMAIL</a>
          {profile.resume && (
            <a href={profile.resume} target="_blank" rel="noreferrer">
              RESUME
            </a>
          )}
        </div>
        <div className="footer-meta kicker">
          <span>
            © {new Date().getFullYear()} {profile.firstName} {profile.lastName}
          </span>
          <span>
            {profile.city.split(',')[0]} · {time} {profile.timeZoneLabel}
          </span>
          <button onClick={() => scrollToTarget('#top')}>BACK TO TOP ↑</button>
        </div>
      </footer>
    </section>
  );
}
