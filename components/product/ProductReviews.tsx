import Link from 'next/link';
import type { Dictionary } from '@/lib/i18n/dictionaries/fr';
import type { Locale } from '@/lib/i18n/config';
import { formatDate, t } from '@/lib/i18n/format';
import type { ReviewEligibility, ReviewSummary } from '@/lib/reviews';
import { Stars } from './Stars';
import { ReviewForm } from './ReviewForm';

type Props = { locale: Locale; dict: Dictionary; productId: string; slug: string; summary: ReviewSummary; eligibility: ReviewEligibility };

export function ProductReviews({ locale, dict, productId, slug, summary, eligibility }: Props) {
  const r = dict.reviews;
  const avg = summary.average.toLocaleString(locale === 'ar' ? 'ar' : locale, { maximumFractionDigits: 1 });
  return (
    <section id="avis" aria-labelledby="titre-avis" className="mt-28 scroll-mt-28 border-t border-expresso pt-10">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="titre-avis" className="font-display text-4xl md:text-5xl">
            {r.title}
          </h2>
          {summary.count > 0 ? (
            <div className="mt-6 flex items-center gap-4">
              <p className="font-display text-6xl leading-none tabular-nums">{avg}</p>
              <div>
                <Stars value={summary.average} label={t(r.average, { avg })} size="h-5 w-5" />
                <p className="mt-1 text-sm text-olive-dark">{t(r.count, { n: summary.count })}</p>
              </div>
            </div>
          ) : (
            <p className="mt-6 text-olive-dark">{r.none}</p>
          )}

          <div className="mt-8">
            {eligibility === 'ok' ? null : eligibility === 'login' ? (
              <Link href={`/${locale}/connexion?callbackUrl=${encodeURIComponent(`/${locale}/produit/${slug}#avis`)}`} className="btn-contour inline-flex">
                {r.loginToReview}
              </Link>
            ) : (
              <p className="text-sm text-olive-dark">{eligibility === 'already' ? r.already : r.buyersOnly}</p>
            )}
          </div>
        </div>

        <div className="space-y-8 lg:col-span-8">
          {eligibility === 'ok' && <ReviewForm productId={productId} />}
          {summary.items.length > 0 && (
            <ul className="divide-y divide-ligne">
              {summary.items.map((item) => (
                <li key={item.id} className="py-6 first:pt-0">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <Stars value={item.rating} label={t(r.stars, { n: item.rating })} />
                    <p className="font-medium" dir="auto">
                      {item.title}
                    </p>
                  </div>
                  <p className="mt-3 whitespace-pre-line leading-relaxed" dir="auto">
                    {item.body}
                  </p>
                  <p className="mt-3 text-sm text-olive-dark">
                    {item.author} · {formatDate(item.createdAt, locale)} · <span className="text-olive-dark">✓ {r.verified}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
