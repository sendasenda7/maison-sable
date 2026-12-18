import Link from 'next/link';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { t } from '@/lib/i18n/format';
import { pageMetadata } from '@/lib/seo';
import { cachedCatalog } from '@/lib/cached';
import { parseCatalogParams } from '@/lib/products';
import { CatalogFilters } from '@/components/catalog/CatalogFilters';
import { ProductCard } from '@/components/product/ProductCard';
import { Reveal } from '@/components/motion/Reveal';
import { GridSkeleton } from '@/components/ui/Skeleton';

export const dynamic = 'force-dynamic';

type Props = { params: { locale: string }; searchParams: Record<string, string | string[] | undefined> };

export function generateMetadata({ params, searchParams }: Props): Metadata {
  if (!isLocale(params.locale)) return {};
  const dict = getDictionary(params.locale);
  const q = parseCatalogParams(searchParams);
  const title = q.categorie ? `${dict.categories[q.categorie]} — ${dict.catalog.title}` : dict.catalog.title;
  return pageMetadata({ locale: params.locale, path: `/collection${q.categorie ? `?categorie=${q.categorie}` : ''}`, title, description: dict.catalog.intro });
}

export default async function CollectionPage({ params, searchParams }: Props) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const dict = getDictionary(locale);
  const query = parseCatalogParams(searchParams);
  const { items, total, pages } = await cachedCatalog(query, locale);

  const pageHref = (page: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) if (typeof v === 'string' && k !== 'page') sp.set(k, v);
    if (page > 1) sp.set('page', String(page));
    const qs = sp.toString();
    return `/${locale}/collection${qs ? `?${qs}` : ''}`;
  };

  return (
    <div className="conteneur py-12 md:py-16">
      <header className="mb-10 border-b border-expresso pb-8">
        <p className="surtitre">{query.categorie ? dict.catalog.title : dict.home.issue}</p>
        <h1 className="mt-3 font-display text-6xl md:text-8xl">{query.categorie ? dict.categories[query.categorie] : dict.catalog.title}</h1>
        <p className="mt-4 max-w-xl">{dict.catalog.intro}</p>
      </header>

      <Suspense fallback={<GridSkeleton />}>
        <CatalogFilters>
          <p className="mb-6 text-sm text-olive-dark" aria-live="polite">
            {t(dict.catalog.results, { n: total })}
          </p>
          {items.length === 0 ? (
            <p className="py-20 text-center font-display text-3xl">{dict.catalog.empty}</p>
          ) : (
            <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((p, i) => (
                <Reveal as="li" key={p.id} delay={Math.min(i, 5) * 0.05}>
                  <ProductCard product={p} priority={i < 3} />
                </Reveal>
              ))}
            </ul>
          )}

          {pages > 1 && (
            <nav aria-label={dict.catalog.pagination} className="mt-16 flex items-center justify-center gap-2">
              {query.page > 1 && (
                <Link href={pageHref(query.page - 1)} className="btn-contour px-4" aria-label={dict.catalog.prevPage}>
                  ←
                </Link>
              )}
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={pageHref(n)}
                  aria-current={n === query.page ? 'page' : undefined}
                  aria-label={t(dict.catalog.pageN, { n })}
                  className={`flex h-12 w-12 items-center justify-center rounded-full text-sm ${n === query.page ? 'bg-expresso text-creme' : 'hover:bg-ligne'}`}
                >
                  {n}
                </Link>
              ))}
              {query.page < pages && (
                <Link href={pageHref(query.page + 1)} className="btn-contour px-4" aria-label={dict.catalog.nextPage}>
                  →
                </Link>
              )}
            </nav>
          )}
        </CatalogFilters>
      </Suspense>
    </div>
  );
}
