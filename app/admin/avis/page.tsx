import Link from 'next/link';
import type { Metadata } from 'next';
import mongoose, { trusted } from 'mongoose';
import { connectDB } from '@/lib/db';
import { Review, type ReviewDoc } from '@/lib/models/Review';
import { Product } from '@/lib/models/Product';
import { formatDate } from '@/lib/i18n/format';
import { Stars } from '@/components/product/Stars';
import { ReviewActions } from '@/components/admin/ReviewActions';

export const metadata: Metadata = { title: 'Avis clients' };
export const dynamic = 'force-dynamic';

export default async function AdminReviews() {
  await connectDB();
  const reviews = await Review.find().sort({ createdAt: -1 }).limit(200).lean<ReviewDoc[]>();
  const products = await Product.find({ _id: trusted({ $in: reviews.map((r) => r.product) }) }, { name: 1, slug: 1 }).lean<
    { _id: mongoose.Types.ObjectId; name: { fr: string }; slug: string }[]
  >();
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const hidden = reviews.filter((r) => r.status === 'masque').length;

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-display text-4xl md:text-5xl">Avis clients</h1>
        <p className="mt-2 text-olive-dark">
          {reviews.length} avis · {hidden} masqué(s). Seuls les clients ayant acheté un produit peuvent le noter ; les avis sont publiés tout de suite et vous pouvez les masquer.
        </p>
      </header>

      {reviews.length === 0 ? (
        <p className="carte p-8 text-center">Aucun avis pour le moment.</p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((r) => {
            const p = byId.get(String(r.product));
            return (
              <li key={String(r._id)} className={`carte p-5 ${r.status === 'masque' ? 'opacity-60' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <Stars value={r.rating} label={`${r.rating} sur 5`} />
                      <p className="font-medium" dir="auto">
                        {r.title}
                      </p>
                      {r.status === 'masque' && <span className="rounded-full bg-ligne px-2 py-0.5 text-xs">Masqué</span>}
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed" dir="auto">
                      {r.body}
                    </p>
                    <p className="mt-2 text-xs text-olive-dark">
                      {r.author} · {formatDate(r.createdAt)} · {r.locale.toUpperCase()} ·{' '}
                      {p ? (
                        <Link href={`/fr/produit/${p.slug}#avis`} className="lien" target="_blank">
                          {p.name.fr}
                        </Link>
                      ) : (
                        'produit supprimé'
                      )}
                    </p>
                  </div>
                  <ReviewActions id={String(r._id)} status={r.status} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
