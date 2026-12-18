import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Coupon } from '@/lib/models/Coupon';
import { couponUpdateSchema, firstError, objectId } from '@/lib/validation';
import { jsonError, readJson, requireAdmin, sameOrigin } from '@/lib/http';

/** Activer / désactiver un code promo. */
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const { error } = await requireAdmin();
  if (error) return error;
  if (!objectId.safeParse(params.id).success) return jsonError('Code invalide.', 400);
  const parsed = couponUpdateSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  await connectDB();
  const coupon = await Coupon.findByIdAndUpdate(params.id, { $set: { active: parsed.data.active } }, { new: true });
  if (!coupon) return jsonError('Code introuvable.', 404);
  return NextResponse.json({ ok: true, active: coupon.active });
}
