import { useEffect, useState } from 'react';
import { profile } from '../data/content';
import { scrollToHash } from '../hooks/useLenis';

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

/** Section ids in page order, used by the nav and the section index. */
export const SECTIONS = ['home', 'work', 'record', 'about', 'contact'];

export function useActiveSection() {
  const [active, setActive] = useState('home');
  useEffect(() => {
    const els = SECTIONS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

export function Nav() {
  const active = useActiveSection();
  const current = active === 'record' ? 'work' : active;

  return (
    <header className="nav" data-l="frame" data-name="Nav">
      <a
        className="nav-logo"
        href="#home"
        data-l="pop"
        data-name="Logo"
        aria-label={`${profile.firstName} ${profile.lastName} — home`}
        onClick={(e) => {
          e.preventDefault();
          scrollToHash('#home');
        }}
      >
        {profile.initial}
      </a>
      <nav aria-label="Primary">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={current === item.id ? 'is-active' : undefined}
            data-l="type"
            data-name="Link"
            onClick={(e) => {
              e.preventDefault();
              scrollToHash(`#${item.id}`);
            }}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
