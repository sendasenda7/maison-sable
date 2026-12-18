import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Coupon } from '@/lib/models/Coupon';
import { couponCreateSchema, firstError } from '@/lib/validation';
import { jsonError, readJson, requireAdmin, sameOrigin } from '@/lib/http';
import { generateCode } from '@/lib/coupons';

/** Création d'un code promo par l'admin (code choisi ou généré automatiquement). */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const { error } = await requireAdmin();
  if (error) return error;
  const parsed = couponCreateSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  const d = parsed.data;
  try {
    await connectDB();
    const coupon = await Coupon.create({
      code: d.code || generateCode('MS'),
      percent: d.percent,
      minSubtotal: d.minSubtotal,
      // Expire à la fin de la journée choisie.
      expiresAt: new Date(new Date(d.expiresAt).setHours(23, 59, 59, 999)),
      maxUses: d.maxUses,
      email: d.email || undefined,
      kind: 'manuel',
    });
    return NextResponse.json({ ok: true, code: coupon.code }, { status: 201 });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) return jsonError('Ce code existe déjà.', 409);
    console.error('[admin coupons]', err);
    return jsonError('Le code n’a pas pu être créé.', 500);
  }
}
