import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { connectDB } from '@/lib/db';
import { Review } from '@/lib/models/Review';
import { reviewModerationSchema, firstError, objectId } from '@/lib/validation';
import { jsonError, readJson, requireAdmin, sameOrigin } from '@/lib/http';

/** Modération : publier ou masquer un avis. */
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const { error } = await requireAdmin();
  if (error) return error;
  if (!objectId.safeParse(params.id).success) return jsonError('Avis invalide.', 400);
  const parsed = reviewModerationSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  await connectDB();
  const review = await Review.findByIdAndUpdate(params.id, { $set: { status: parsed.data.status } }, { new: true });
  if (!review) return jsonError('Avis introuvable.', 404);
  revalidateTag('reviews');
  revalidatePath('/[locale]', 'layout');
  return NextResponse.json({ ok: true, status: review.status });
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const { error } = await requireAdmin();
  if (error) return error;
  if (!objectId.safeParse(params.id).success) return jsonError('Avis invalide.', 400);
  await connectDB();
  const deleted = await Review.findByIdAndDelete(params.id);
  if (!deleted) return jsonError('Avis introuvable.', 404);
  revalidateTag('reviews');
  revalidatePath('/[locale]', 'layout');
  return NextResponse.json({ ok: true });
}
