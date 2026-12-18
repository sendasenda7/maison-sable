import 'server-only';
import { unstable_cache } from 'next/cache';
import { getCategoryCounts, getNewArrivals, getProductBySlug, getSimilarProducts, listProducts, type CatalogQuery, type ProductDetail } from './products';
import type { Locale } from './i18n/config';
import { getFeaturedReviews } from './reviews';

/**
 * Lectures du catalogue mises en cache 5 minutes (étiquette « products »).
 * Toute modification dans l'admin appelle revalidateTag('products').
 */
const opts = { revalidate: 300, tags: ['products'] };

export const cachedNewArrivals = unstable_cache((locale: Locale) => getNewArrivals(locale), ['new-arrivals'], opts);
export const cachedCategoryCounts = unstable_cache(() => getCategoryCounts(), ['category-counts'], opts);
export const cachedProduct = unstable_cache((slug: string, locale: Locale) => getProductBySlug(slug, locale), ['product'], opts);
export const cachedSimilar = unstable_cache((p: ProductDetail, locale: Locale) => getSimilarProducts(p, locale), ['similar'], opts);
export const cachedCatalog = unstable_cache((q: CatalogQuery, locale: Locale) => listProducts(q, locale), ['catalog'], opts);

/** Avis mis en avant sur l'accueil (étiquette « reviews », vidée à chaque nouvel avis ou modération). */
export const cachedFeaturedReviews = unstable_cache((locale: Locale) => getFeaturedReviews(locale), ['featured-reviews'], { revalidate: 300, tags: ['reviews'] });
