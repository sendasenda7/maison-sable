import 'server-only';
import mongoose, { trusted } from 'mongoose';
import { connectDB } from './db';
import { Review, type ReviewDoc } from './models/Review';
import { Order } from './models/Order';
import { Product } from './models/Product';
import { REVENUE_STATUSES } from './catalog';
import { pick, type Locale } from './i18n/config';

export type PublicReview = { id: string; author: string; rating: number; title: string; body: string; createdAt: string };
export type ReviewSummary = { average: number; count: number; items: PublicReview[] };
export type ReviewEligibility = 'login' | 'buyersOnly' | 'already' | 'ok';

const toPublic = (r: ReviewDoc): PublicReview => ({
  id: String(r._id),
  author: r.author,
  rating: r.rating,
  title: r.title,
  body: r.body,
  createdAt: new Date(r.createdAt).toISOString(),
});

/** Note moyenne, nombre d'avis publiés et les plus récents. */
export async function getProductReviews(productId: string, limit = 20): Promise<ReviewSummary> {
  await connectDB();
  const id = new mongoose.Types.ObjectId(productId);
  const [stats] = await Review.aggregate<{ average: number; count: number }>([
    { $match: { product: id, status: 'publie' } },
    { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const items = await Review.find({ product: id, status: 'publie' }).sort({ createdAt: -1 }).limit(limit).lean<ReviewDoc[]>();
  return { average: stats ? Math.round(stats.average * 10) / 10 : 0, count: stats?.count ?? 0, items: items.map(toPublic) };
}

/** Un client peut noter un produit s'il l'a acheté (commande payée, ou livrée pour le paiement à la livraison). */
export async function hasPurchased(userId: string, productId: string): Promise<boolean> {
  await connectDB();
  // Chaque opérateur est marqué « trusted » un par un : sinon sanitizeFilter les neutralise.
  const found = await Order.exists({
    user: userId,
    'items.product': productId,
    $or: [
      { paymentMethod: trusted({ $ne: 'livraison' }), status: trusted({ $in: REVENUE_STATUSES }) },
      { paymentMethod: 'livraison', status: 'livree' },
    ],
  });
  return Boolean(found);
}

export async function getEligibility(userId: string | undefined, productId: string): Promise<ReviewEligibility> {
  if (!userId) return 'login';
  await connectDB();
  if (await Review.exists({ product: productId, user: userId })) return 'already';
  return (await hasPurchased(userId, productId)) ? 'ok' : 'buyersOnly';
}

/** Avis mis en avant sur l'accueil : les plus récents notés 4 ou 5. */
export async function getFeaturedReviews(locale: Locale, limit = 3) {
  await connectDB();
  const reviews = await Review.find({ status: 'publie', rating: trusted({ $gte: 4 }) })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean<ReviewDoc[]>();
  if (reviews.length === 0) return [];
  const products = await Product.find({ _id: trusted({ $in: reviews.map((r) => r.product) }) }, { name: 1, slug: 1 }).lean<
    { _id: mongoose.Types.ObjectId; name: Record<Locale, string>; slug: string }[]
  >();
  const byId = new Map(products.map((p) => [String(p._id), p]));
  return reviews.map((r) => {
    const p = byId.get(String(r.product));
    return { ...toPublic(r), productName: p ? pick(p.name, locale) : '', productSlug: p?.slug ?? '' };
  });
}

/** « Camille Martin » → « Camille M. » : on ne publie jamais le nom complet. */
export function publicAuthorName(fullName: string) {
  const [first, ...rest] = fullName.trim().split(/\s+/);
  const initial = rest.length ? ` ${rest[rest.length - 1][0].toUpperCase()}.` : '';
  return `${first}${initial}`.slice(0, 60);
}
