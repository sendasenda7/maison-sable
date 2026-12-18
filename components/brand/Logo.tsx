/** Wordmark « MAISON SABLE » en SVG : net à toutes les tailles, couleur héritée du texte. */
export function Logo({ className = '', title = 'Maison Sable' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 420 44" className={className} role="img" aria-label={title} fill="currentColor">
      <text
        x="210"
        y="34"
        textAnchor="middle"
        fontFamily="var(--font-display), 'Bodoni Moda', Georgia, serif"
        fontSize="38"
        letterSpacing="9"
        direction="ltr"
      >
        MAISON SABLE
      </text>
    </svg>
  );
}

/** Monogramme « MS » (aussi utilisé comme favicon dans app/icon.svg). */
export function Monogram({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#2B1D16" />
      <circle cx="32" cy="32" r="26" fill="none" stroke="#C98A5E" strokeWidth="1" />
      <text x="32" y="41" textAnchor="middle" fontFamily="var(--font-display), Georgia, serif" fontSize="24" fill="#FAF7F2">
        MS
      </text>
    </svg>
  );
}
