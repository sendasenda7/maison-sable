/** Étoiles de notation (affichage seul). La note exacte est lue par les lecteurs d'écran. */
export function Stars({ value, label, size = 'h-4 w-4' }: { value: number; label: string; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={label}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1)));
        return (
          <svg key={i} viewBox="0 0 24 24" className={`${size} rtl:-scale-x-100`} aria-hidden="true">
            <defs>
              <linearGradient id={`etoile-${i}-${Math.round(fill * 100)}`}>
                <stop offset={`${fill * 100}%`} stopColor="#9A5B34" />
                <stop offset={`${fill * 100}%`} stopColor="#DCCFBF" />
              </linearGradient>
            </defs>
            <path
              d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8L12 2.8Z"
              fill={`url(#etoile-${i}-${Math.round(fill * 100)})`}
            />
          </svg>
        );
      })}
    </span>
  );
}
