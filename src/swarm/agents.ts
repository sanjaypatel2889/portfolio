/** What kind of layer an agent prefers to pick up. */
export type Role = 'text' | 'frame' | 'media' | 'review';

export interface AgentDef {
  name: string;
  color: string;
  role: Role;
  /** label used when the agent runs a review pass over a finished layer */
  check: string;
}

/** The swarm. On small screens only the first six are spawned. */
export const AGENTS: AgentDef[] = [
  { name: 'Layout', color: '#a78bfa', role: 'frame', check: 'Grid ✓' },
  { name: 'Typeset', color: '#34d399', role: 'text', check: 'Kerning ✓' },
  { name: 'Render', color: '#f472b6', role: 'media', check: 'Pixels ✓' },
  { name: 'Palette', color: '#facc15', role: 'frame', check: 'Contrast ✓' },
  { name: 'Copy', color: '#38bdf8', role: 'text', check: 'Copy ✓' },
  { name: 'Review', color: '#fb923c', role: 'review', check: 'Review ✓' },
  { name: 'Scout', color: '#60a5fa', role: 'review', check: 'Scanned ✓' },
  { name: 'Index', color: '#4ade80', role: 'text', check: 'Indexed ✓' },
  { name: 'Motion', color: '#fb7185', role: 'media', check: '60 fps ✓' },
  { name: 'UI', color: '#818cf8', role: 'frame', check: 'a11y ✓' },
  { name: 'Lint', color: '#e5e7eb', role: 'review', check: '0 issues' },
  { name: 'Deploy', color: '#2dd4bf', role: 'frame', check: 'Shipped ✓' },
];
