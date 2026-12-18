'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

type WishlistState = { slugs: string[]; has: (slug: string) => boolean; toggle: (slug: string) => void; count: number; ready: boolean };

const WishlistContext = createContext<WishlistState | null>(null);
const STORAGE_KEY = 'maison-sable-favoris-v1';
const MAX = 60;

/** Liste d'envies gardée dans le navigateur (aucune donnée envoyée tant qu'on n'ouvre pas la page Favoris). */
export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
      if (Array.isArray(raw)) setSlugs(raw.filter((s): s is string => typeof s === 'string' && /^[a-z0-9-]{1,80}$/.test(s)).slice(0, MAX));
    } catch {
      /* stockage indisponible (navigation privée stricte) : liste vide */
    }
    setReady(true);
    // Synchronise les onglets ouverts en même temps.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      try {
        setSlugs(JSON.parse(e.newValue ?? '[]'));
      } catch {
        setSlugs([]);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
    } catch {
      /* ignoré */
    }
  }, [slugs, ready]);

  const toggle = useCallback((slug: string) => {
    setSlugs((list) => (list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list].slice(0, MAX)));
  }, []);

  const value = useMemo<WishlistState>(
    () => ({ slugs, has: (s) => slugs.includes(s), toggle, count: slugs.length, ready }),
    [slugs, toggle, ready],
  );
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist doit être utilisé dans <WishlistProvider>');
  return ctx;
}
