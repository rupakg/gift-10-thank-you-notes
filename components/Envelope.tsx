// Original inline SVG: an envelope with a letter peeking out and a heart seal. Decorative only.
export default function Envelope() {
  return (
    <svg className="envelope" viewBox="0 0 320 200" role="img" aria-label="An envelope with a letter and a heart seal">
      <g className="env-letter">
        <rect x="64" y="22" width="192" height="128" rx="8" fill="var(--surface)" stroke="var(--border)" strokeWidth="2" />
        <path d="M88 52h96M88 72h144M88 92h132M88 112h104" stroke="var(--accent)" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" />
      </g>
      <path d="M24 60 160 150 296 60V172a12 12 0 0 1-12 12H36a12 12 0 0 1-12-12Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 172 124 108M296 172 196 108" stroke="var(--accent)" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
      <path d="M24 60 160 150 296 60" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <g className="env-seal" transform="translate(160 146)">
        <circle r="22" fill="var(--accent)" />
        <path d="M0 11C-14 2-14-9-6-10c4-1 6 1 6 4 0-3 2-5 6-4 8 1 8 12-6 21Z" fill="var(--on-accent)" />
      </g>
    </svg>
  );
}
