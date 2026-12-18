import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { connectDB } from '@/lib/db';
import { Review } from '@/lib/models/Review';
import { User } from '@/lib/models/User';
import { reviewSchema, firstError } from '@/lib/validation';
import { rateLimit } from '@/lib/rate-limit';
import { jsonError, readJson, requireUser, sameOrigin } from '@/lib/http';
import { hasPurchased, publicAuthorName } from '@/lib/reviews';

/** Publication d'un avis : client connecté, ayant acheté le produit, un seul avis par produit. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const { session, error } = await requireUser();
  if (error) return error;
  if (!rateLimit(`review:${session.user.id}`, 10, 60 * 60_000).ok) return jsonError('Trop d’avis en peu de temps. Réessayez plus tard.', 429);

  const parsed = reviewSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  const { productId, rating, title, body, locale = 'fr' } = parsed.data;

  try {
    await connectDB();
    if (!(await hasPurchased(session.user.id, productId))) {
      return jsonError('Seuls les clients ayant acheté cette pièce peuvent laisser un avis.', 403, { code: 'BUYERS_ONLY' });
    }
    const user = await User.findById(session.user.id).select('name').lean<{ name: string }>();
    await Review.create({
      product: productId,
      user: session.user.id,
      author: publicAuthorName(user?.name ?? session.user.name ?? 'Client'),
      rating,
      title,
      body,
      locale,
    });
    revalidateTag('reviews');
  revalidatePath('/[locale]', 'layout');
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) return jsonError('Vous avez déjà donné votre avis sur cette pièce.', 409, { code: 'ALREADY' });
    console.error('[reviews]', err);
    return jsonError('Votre avis n’a pas pu être publié.', 500);
  }
}
