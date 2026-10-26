import { useEffect, useMemo, useRef, useState } from 'react';
import { profile, socials } from '../data/content';
import { scrollToTarget } from '../lib/scrollState';

interface Command {
  label: string;
  hint: string;
  run: () => void;
}

/** Ctrl/⌘+K menu to jump to sections or open links. */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const commands = useMemo<Command[]>(() => {
    const go = (label: string, target: string): Command => ({ label: `Go to ${label}`, hint: 'SECTION', run: () => scrollToTarget(target) });
    return [
      go('Work', '#work'),
      go('Archive', '#archive'),
      go('Experience', '#experience'),
      go('Skills', '#skills'),
      go('Contact', '#contact'),
      ...socials.map((s) => ({
        label: `Open ${s.label.charAt(0) + s.label.slice(1).toLowerCase()}`,
        hint: 'LINK',
        run: () => window.open(s.href, '_blank', 'noopener'),
      })),
      ...(profile.resume
        ? [{ label: 'Open resume', hint: 'PDF', run: () => window.open(profile.resume, '_blank', 'noopener') }]
        : []),
      { label: 'Send email', hint: 'MAIL', run: () => (window.location.href = `mailto:${profile.email}`) },
    ];
  }, []);

  const results = commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    input.current?.focus();
  }, [open]);

  if (!open) return null;

  const runAt = (i: number) => {
    const cmd = results[i];
    if (!cmd) return;
    onClose();
    cmd.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') runAt(active);
  };

  return (
    <div className="palette-backdrop" onClick={onClose}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command menu" onClick={(e) => e.stopPropagation()} onKeyDown={onKeyDown}>
        <div className="palette-input-row">
          <span className="palette-prompt">&gt;</span>
          <input
            ref={input}
            autoFocus
            className="palette-input"
            placeholder="Type a command…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            aria-label="Search commands"
          />
          <kbd className="palette-esc">ESC</kbd>
        </div>
        <ul className="palette-list" role="listbox">
          {results.length === 0 && <li className="palette-empty">No matches</li>}
          {results.map((c, i) => (
            <li
              key={c.label}
              role="option"
              aria-selected={i === active}
              className={`palette-item ${i === active ? 'is-active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => runAt(i)}
            >
              <span>{c.label}</span>
              <span className="palette-hint">{c.hint}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
