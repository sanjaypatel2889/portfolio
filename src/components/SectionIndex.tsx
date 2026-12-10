import { SECTIONS, useActiveSection } from './Nav';

const LABELS: Record<string, string> = {
  home: 'SEC_HOME',
  work: 'SEC_WORK',
  record: 'SEC_RECORD',
  about: 'SEC_ABOUT',
  contact: 'SEC_CONTACT',
};

/** The tiny HUD labels in the top corners: "// 02.00 SEC_WORK" and "INDEX [02 / 05]". */
export function SectionIndex() {
  const active = useActiveSection();
  const i = Math.max(0, SECTIONS.indexOf(active)) + 1;
  const n = String(i).padStart(2, '0');
  return (
    <div className="sec-index" aria-hidden="true">
      <span>
        // {n}.00 {LABELS[active]}
      </span>
      <span>
        INDEX [{n} / {String(SECTIONS.length).padStart(2, '0')}]
      </span>
    </div>
  );
}
