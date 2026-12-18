/** Bandeau d'arguments qui défile (se fige si l'utilisateur préfère réduire les animations). */
export function Banner({ items, tone = 'dark' }: { items: string[]; tone?: 'dark' | 'light' }) {
  const row = [...items, ...items];
  return (
    <div
      className={`overflow-hidden border-y py-4 ${
        tone === 'dark' ? 'border-expresso bg-expresso text-sable' : 'border-expresso text-expresso'
      }`}
    >
      <ul className="sr-only">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      <div aria-hidden="true" className="flex w-max animate-defile gap-10 whitespace-nowrap text-xs uppercase tracking-large rtl:[animation-direction:reverse]">
        {[...row, ...row].map((i, n) => (
          <span key={n} className="flex items-center gap-10">
            {i}
            <span className="text-cognac-light">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
