import { getEngine } from '../swarm/engine';
import { useSwarm } from '../swarm/store';

/** The floating HUD: live agents, layer progress and the swarm controls. */
export function ControlPill() {
  const s = useSwarm();
  const engine = getEngine();
  const pct = s.total ? s.built / s.total : 0;
  const done = s.phase === 'complete' || s.phase === 'off';

  if (s.phase === 'boot') return null;

  return (
    <div className={`pill${done ? ' is-done' : ''}`} role="region" aria-label="Agent swarm controls">
      <span className="pill-live">
        <i className={s.paused ? 'is-paused' : undefined} />
        <b>{s.phase === 'off' ? 0 : s.agents}</b> <span className="pill-word">AGENTS LIVE</span>
      </span>

      <span className="pill-sep" />

      <span className="pill-layers">
        {done ? (
          <>
            <b>✓ {s.total}</b> <span className="pill-word">LAYERS SHIPPED</span>
          </>
        ) : (
          <>
            <b>{s.built}</b>
            <span className="pill-of">/ {s.total}</span> <span className="pill-word">LAYERS</span>
          </>
        )}
        <span className="pill-bar">
          <i style={{ transform: `scaleX(${pct})` }} />
        </span>
      </span>

      {!done && (
        <>
          <button
            className="pill-btn"
            onClick={() => engine?.setPaused(!s.paused)}
            aria-label={s.paused ? 'Resume agents' : 'Pause agents'}
            title={s.paused ? 'Resume' : 'Pause'}
          >
            {s.paused ? (
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M3 1.5v9l7-4.5z" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M3 1.5h2v9H3zM7 1.5h2v9H7z" fill="currentColor" />
              </svg>
            )}
          </button>
          <button className="pill-btn pill-hide-sm" onClick={() => engine?.cycleSpeed()} aria-label="Change build speed" title="Speed">
            {s.speed}×
          </button>
          <button
            className={`pill-btn pill-hide-sm${s.tour ? ' is-on' : ''}`}
            onClick={() => engine?.setTour(!s.tour)}
            aria-pressed={s.tour}
            title="Auto-scroll while the agents build"
          >
            TOUR
          </button>
        </>
      )}

      {s.phase !== 'off' && (
        <button
          className={`pill-btn pill-hide-sm${s.cursors ? ' is-on' : ''}`}
          onClick={() => engine?.setCursors(!s.cursors)}
          aria-pressed={s.cursors}
          title="Show or hide the agent cursors"
        >
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M6 1v4.2M3.2 2.6a4.5 4.5 0 1 0 5.6 0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          AGENTS {s.cursors ? 'ON' : 'OFF'}
        </button>
      )}

      {s.phase === 'off' ? null : done ? (
        <button className="pill-cta" onClick={() => engine?.rebuild()}>
          ↻ REBUILD
        </button>
      ) : (
        <button className="pill-cta" onClick={() => engine?.skip()}>
          SKIP ⏭
        </button>
      )}
    </div>
  );
}
