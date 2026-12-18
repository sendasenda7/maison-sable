import { NextResponse } from 'next/server';
import { isLocale } from '@/lib/i18n/config';
import { getProductsBySlugs } from '@/lib/products';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { jsonError } from '@/lib/http';

/** Renvoie les fiches des produits mis en favoris (liste gardée dans le navigateur du client). */
export async function GET(request: Request) {
  if (!rateLimit(`favoris:${clientIp(request.headers)}`, 60, 60_000).ok) return jsonError('Trop de requêtes.', 429);
  const url = new URL(request.url);
  const locale = url.searchParams.get('locale') ?? 'fr';
  if (!isLocale(locale)) return jsonError('Langue inconnue.');
  const slugs = (url.searchParams.get('slugs') ?? '').split(',').filter(Boolean);
  try {
    return NextResponse.json({ products: await getProductsBySlugs(slugs, locale) });
  } catch (error) {
    console.error('[favoris]', error);
    return jsonError('Favoris indisponibles pour le moment.', 500);
  }
}
