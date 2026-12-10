import type { ReactNode } from 'react';
import { profile, socials } from '../data/content';

const Icon = {
  mail: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <rect x="1.5" y="3" width="13" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="m2 4 6 4.6L14 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M8 .5a7.5 7.5 0 0 0-2.4 14.6c.4.1.5-.2.5-.4v-1.3c-2.1.5-2.5-1-2.5-1-.4-.9-.9-1.1-.9-1.1-.7-.5 0-.5 0-.5.8.1 1.2.8 1.2.8.7 1.2 1.8.8 2.3.6 0-.5.3-.8.5-1-1.7-.2-3.4-.8-3.4-3.7 0-.8.3-1.5.8-2-.1-.2-.3-1 .1-2 0 0 .6-.2 2 .8a7 7 0 0 1 3.8 0c1.4-1 2-.8 2-.8.4 1 .2 1.8.1 2 .5.5.8 1.2.8 2 0 2.9-1.8 3.5-3.4 3.7.3.2.5.7.5 1.4v2.1c0 .2.1.5.6.4A7.5 7.5 0 0 0 8 .5"
      />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3.6 5.6H1.2V15h2.4zM2.4 1.2a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8M15 9.7c0-2.5-1.3-4.3-3.6-4.3-1.1 0-1.9.6-2.2 1.2v-1H6.9V15h2.4v-4.7c0-1.2.3-2.4 1.8-2.4s1.5 1.4 1.5 2.5V15H15z"
      />
    </svg>
  ),
  pin: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 15s5-4.6 5-8.5A5 5 0 0 0 3 6.5C3 10.4 8 15 8 15z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="8" cy="6.5" r="1.8" fill="currentColor" />
    </svg>
  ),
};

interface Row {
  label: string;
  value: string;
  href?: string;
  icon: ReactNode;
}

export function Contact() {
  const gh = socials.find((s) => s.label === 'GitHub');
  const li = socials.find((s) => s.label === 'LinkedIn');
  const rows: Row[] = [
    { label: 'Email', value: profile.email, href: `mailto:${profile.email}`, icon: Icon.mail },
    ...(li ? [{ label: 'LinkedIn', value: li.handle, href: li.href, icon: Icon.linkedin }] : []),
    ...(gh ? [{ label: 'GitHub', value: gh.handle, href: gh.href, icon: Icon.github }] : []),
    { label: 'Location', value: profile.city, icon: Icon.pin },
  ];

  return (
    <section id="contact" className="section contact">
      <div className="contact-left">
        <p className="eyebrow" data-l="type" data-name="Eyebrow">
          Contact
        </p>
        <h2 className="display display-xl">
          <span data-l="type" data-speed="slow" data-name="Heading">
            Let&rsquo;s work
          </span>
          <br />
          <span className="accent" data-l="type" data-speed="slow" data-name="Heading">
            together.
          </span>
        </h2>
        <p className="contact-note" data-l="type" data-speed="fast">
          {profile.contactNote}
        </p>
        <div className="contact-btns">
          <a className="btn" href={`mailto:${profile.email}`} data-l="pop" data-name="CTA">
            Email me <span aria-hidden="true">↗</span>
          </a>
          <a className="btn btn-ghost" href={profile.resume} target="_blank" rel="noreferrer" data-l="pop" data-name="CTA">
            Résumé <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>

      <ul className="contact-list">
        {rows.map((r) => (
          <li key={r.label} data-l="frame" data-name="Contact">
            <span className="ci-ico" data-l="pop" data-name="Icon">
              {r.icon}
            </span>
            <div>
              <span className="ci-label" data-l="type">
                {r.label}
              </span>
              {r.href ? (
                <a className="ci-val" href={r.href} target={r.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" data-l="type">
                  {r.value}
                </a>
              ) : (
                <span className="ci-val" data-l="type">
                  {r.value}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>

      <div className="ship" data-swarm-home>
        <p data-l="type" data-speed="slow" data-name="Display">
          Ship it
        </p>
        <p className="accent" data-l="type" data-speed="slow" data-name="Display">
          for real.
        </p>
        <span className="ship-dot" data-l="pop" data-name="Dot" aria-hidden="true" />
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer" data-l="frame" data-name="Footer">
      <span data-l="type">
        © {profile.year} {profile.firstName} {profile.lastName}
      </span>
      <span data-l="type">Built by an agent swarm · {profile.city}</span>
    </footer>
  );
}
