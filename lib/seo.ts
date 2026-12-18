import type { Metadata } from 'next';
import { locales, ogLocale, type Locale } from './i18n/config';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

/** Métadonnées d'une page : titre, description, URL canonique, versions linguistiques et Open Graph. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  image = '/og.jpg',
  noIndex = false,
}: {
  locale: Locale;
  path: string; // sans préfixe de langue, ex. "/collection"
  title: string;
  description: string;
  image?: string;
  noIndex?: boolean;
}): Metadata {
  const url = `/${locale}${path}`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: Object.fromEntries([...locales.map((l) => [l, `/${l}${path}`]), ['x-default', `/fr${path}`]]),
    },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName: 'Maison Sable',
      locale: ogLocale[locale],
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}
