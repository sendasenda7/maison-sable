import type { MetadataRoute } from 'next';
import { locales } from '@/lib/i18n/config';
import { SITE_URL } from '@/lib/seo';
import { getAllSlugs } from '@/lib/products';

export const dynamic = 'force-dynamic';

const STATIC = ['', '/collection', '/a-propos', '/faq', '/livraison-retours', '/contact', '/mentions-legales', '/cgv', '/credits-photos'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const alternates = (path: string) => ({ languages: Object.fromEntries(locales.map((l) => [l, `${SITE_URL}/${l}${path}`])) });
  const entries: MetadataRoute.Sitemap = STATIC.flatMap((path) =>
    locales.map((l) => ({
      url: `${SITE_URL}/${l}${path}`,
      changeFrequency: path === '' || path === '/collection' ? ('weekly' as const) : ('yearly' as const),
      priority: path === '' ? 1 : path === '/collection' ? 0.9 : 0.4,
      alternates: alternates(path),
    })),
  );

  try {
    const products = await getAllSlugs();
    for (const p of products) {
      for (const l of locales) {
        entries.push({
          url: `${SITE_URL}/${l}/produit/${p.slug}`,
          lastModified: p.updatedAt,
          changeFrequency: 'weekly',
          priority: 0.8,
          alternates: alternates(`/produit/${p.slug}`),
        });
      }
    }
  } catch (error) {
    console.error('[sitemap] base indisponible', error);
  }
  return entries;
}
