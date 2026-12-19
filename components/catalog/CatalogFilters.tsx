'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useI18n } from '../providers/I18nProvider';
import { CATEGORIES, COLORS, COLOR_CODES, LEATHERS } from '@/lib/catalog';
import { IconFilter, IconSearch } from '../ui/icons';

/** Filtres du catalogue : tout est stocké dans l'URL pour pouvoir partager une sélection. */
export function CatalogFilters({ children }: { children: React.ReactNode }) {
  const { dict } = useI18n();
  const c = dict.catalog;
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(params.get('q') ?? '');
  const [min, setMin] = useState(params.get('min') ?? '');
  const [max, setMax] = useState(params.get('max') ?? '');
  const searchRef = useRef<HTMLInputElement>(null);

  const list = (key: string) => (params.get(key) ?? '').split(',').filter(Boolean);

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === '') next.delete(k);
      else next.set(k, v);
    }
    if (!('page' in changes)) next.delete('page');
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  function toggle(key: string, value: string) {
    const current = list(key);
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    update({ [key]: next.join(',') || null });
  }

  // Recherche instantanée : l'URL se met à jour 300 ms après la dernière frappe.
  useEffect(() => {
    if ((params.get('q') ?? '') === q) return;
    const id = setTimeout(() => update({ q: q.trim() || null }), 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  useEffect(() => {
    if (window.location.hash === '#recherche') searchRef.current?.focus();
  }, []);

  const category = params.get('categorie');
  const sort = params.get('tri') ?? 'nouveautes';
  const active = ['q', 'categorie', 'couleur', 'cuir', 'min', 'max'].some((k) => params.get(k));

  const panel = (
    <div className="space-y-8">
      <fieldset>
        <legend className="mb-3 text-xs uppercase tracking-large">{c.category}</legend>
        <div className="flex flex-wrap gap-2">
          {[null, ...CATEGORIES].map((cat) => {
            const selected = (cat ?? null) === (category ?? null);
            return (
              <button
                key={cat ?? 'tout'}
                type="button"
                aria-pressed={selected}
                onClick={() => update({ categorie: cat })}
                className={`min-h-[40px] rounded-full border px-4 text-sm transition-colors ${selected ? 'border-expresso bg-expresso text-creme' : 'border-ligne hover:border-expresso'}`}
              >
                {cat ? dict.categories[cat] : c.all}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-xs uppercase tracking-large">{c.price}</legend>
        <div className="flex gap-3">
          {(
            [
              ['min', min, setMin, c.min],
              ['max', max, setMax, c.max],
            ] as const
          ).map(([key, value, set, label]) => (
            <div key={key} className="flex-1">
              <label htmlFor={`prix-${key}`} className="mb-1 block text-xs text-olive-dark">
                {label}
              </label>
              <input
                id={`prix-${key}`}
                type="number"
                inputMode="numeric"
                min={0}
                max={1000}
                value={value}
                onChange={(e) => set(e.target.value)}
                onBlur={() => update({ [key]: value || null })}
                onKeyDown={(e) => e.key === 'Enter' && update({ [key]: value || null })}
                className="champ"
              />
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-xs uppercase tracking-large">{c.color}</legend>
        <div className="flex flex-wrap gap-3">
          {COLOR_CODES.map((code) => {
            const selected = list('couleur').includes(code);
            return (
              <button
                key={code}
                type="button"
                aria-pressed={selected}
                onClick={() => toggle('couleur', code)}
                className={`flex min-h-[40px] items-center gap-2 rounded-full border py-1 pe-3 ps-1 text-sm transition-colors ${selected ? 'border-expresso bg-creme' : 'border-ligne hover:border-expresso'}`}
              >
                <span className={`h-7 w-7 rounded-full ${selected ? 'ring-2 ring-cognac ring-offset-2 ring-offset-creme' : ''}`} style={{ background: COLORS[code] }} aria-hidden="true" />
                {dict.colors[code]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-xs uppercase tracking-large">{c.leather}</legend>
        <div className="space-y-1">
          {LEATHERS.map((l) => (
            <label key={l} className="flex min-h-[40px] cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" className="h-5 w-5 accent-cognac" checked={list('cuir').includes(l)} onChange={() => toggle('cuir', l)} />
              {dict.leathers[l]}
            </label>
          ))}
        </div>
      </fieldset>

      {active && (
        <button
          type="button"
          className="lien text-sm"
          onClick={() => {
            setQ('');
            setMin('');
            setMax('');
            startTransition(() => router.replace(pathname, { scroll: false }));
          }}
        >
          {c.reset}
        </button>
      )}
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="relative w-full md:max-w-md">
            <label htmlFor="recherche" className="mb-1.5 block text-xs uppercase tracking-large">
              {c.search}
            </label>
            <IconSearch className="pointer-events-none absolute bottom-3.5 start-4 h-5 w-5 text-olive-dark" />
            <input id="recherche" ref={searchRef} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.searchPlaceholder} className="champ ps-12" maxLength={60} />
          </div>
          <div className="flex items-end gap-3">
            <button type="button" className="btn-contour flex-1 lg:hidden" aria-expanded={open} aria-controls="filtres" onClick={() => setOpen((o) => !o)}>
              <IconFilter /> {open ? c.hideFilters : c.showFilters}
            </button>
            <div className="w-[168px] shrink-0">
              <label htmlFor="tri" className="mb-1.5 block text-xs uppercase tracking-large">
                {c.sort}
              </label>
              <select id="tri" value={sort} onChange={(e) => update({ tri: e.target.value === 'nouveautes' ? null : e.target.value })} className="champ pe-10">
                <option value="nouveautes">{c.sortNew}</option>
                <option value="prix-asc">{c.sortPriceAsc}</option>
                <option value="prix-desc">{c.sortPriceDesc}</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <aside id="filtres" aria-label={c.filters} className="lg:col-span-3">
        <div className="hidden lg:block">{panel}</div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div className="overflow-hidden lg:hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              <div className="pb-6">{panel}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </aside>

      <div className={`transition-opacity duration-200 lg:col-span-9 ${pending ? 'opacity-50' : ''}`} aria-busy={pending}>
        {children}
      </div>
    </div>
  );
}
