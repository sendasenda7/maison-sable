import { NextResponse } from 'next/server';
import { couponCheckSchema, firstError } from '@/lib/validation';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { jsonError, readJson, sameOrigin } from '@/lib/http';
import { checkCoupon, toApplied } from '@/lib/coupons';

/**
 * Vérifie un code promo pour l'afficher dans le panier (sans le consommer).
 * Limité à 10 essais par minute : impossible de deviner des codes par force brute.
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  if (!rateLimit(`coupon:${clientIp(request.headers)}`, 10, 60_000).ok) return jsonError('Trop d’essais. Patientez une minute.', 429, { code: 'TOO_MANY' });
  const parsed = couponCheckSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error), 400, { code: 'unknown' });
  try {
    const result = await checkCoupon(parsed.data.code, { email: parsed.data.email || null, subtotal: parsed.data.subtotal });
    if (!result.ok) return jsonError('Code non valable.', 404, { code: result.reason, minSubtotal: result.minSubtotal });
    return NextResponse.json({ promo: toApplied(result.coupon) });
  } catch (error) {
    console.error('[coupon]', error);
    return jsonError('Vérification impossible pour le moment.', 500);
  }
}
