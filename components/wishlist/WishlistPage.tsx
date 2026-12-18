'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useWishlist } from '../providers/WishlistProvider';
import { useI18n } from '../providers/I18nProvider';
import { ProductCard } from '../product/ProductCard';
import { Skeleton } from '../ui/Skeleton';
import { t } from '@/lib/i18n/format';
import type { ProductCardData } from '@/lib/products';

export function WishlistPage() {
  const { slugs, ready } = useWishlist();
  const { locale, dict } = useI18n();
  const [products, setProducts] = useState<ProductCardData[] | null>(null);
  const [error, setError] = useState(false);
  const key = slugs.join(',');

  useEffect(() => {
    if (!ready) return;
    if (!key) {
      setProducts([]);
      return;
    }
    const ctrl = new AbortController();
    fetch(`/api/favoris?locale=${locale}&slugs=${encodeURIComponent(key)}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { products: ProductCardData[] }) => {
        setProducts(d.products);
        setError(false);
      })
      .catch((e: Error) => {
        if (e.name !== 'AbortError') setError(true);
      });
    return () => ctrl.abort();
  }, [key, locale, ready]);

  // On n'affiche que les favoris encore présents (un retrait sur cette page est immédiat).
  const visible = products?.filter((p) => slugs.includes(p.slug)) ?? null;

  return (
    <div className="conteneur py-12 md:py-16">
      <p className="surtitre">{dict.nav.wishlist}</p>
      <h1 className="mt-3 font-display text-5xl md:text-6xl">{dict.wishlist.title}</h1>
      <p className="mb-10 mt-3 text-olive-dark">{visible && visible.length > 0 ? t(dict.wishlist.count, { n: visible.length }) : dict.wishlist.intro}</p>

      {error ? (
        <p role="alert" className="carte p-8 text-center">
          {dict.common.error}
        </p>
      ) : visible === null ? (
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <li key={i}>
              <Skeleton className="aspect-[4/5] w-full rounded-card" />
            </li>
          ))}
        </ul>
      ) : visible.length === 0 ? (
        <div className="carte mx-auto max-w-xl p-10 text-center">
          <p>{dict.wishlist.empty}</p>
          <Link href={`/${locale}/collection`} className="btn-primaire mt-6 inline-flex">
            {dict.wishlist.emptyCta}
          </Link>
        </div>
      ) : (
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
