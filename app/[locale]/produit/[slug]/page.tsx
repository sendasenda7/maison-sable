import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { SITE_URL, pageMetadata } from '@/lib/seo';
import { cachedProduct, cachedSimilar } from '@/lib/cached';
import { totalStock } from '@/lib/products';
import { ProductView } from '@/components/product/ProductView';
import { ProductCard } from '@/components/product/ProductCard';
import { Reveal } from '@/components/motion/Reveal';
import { ProductReviews } from '@/components/product/ProductReviews';
import { getEligibility, getProductReviews } from '@/lib/reviews';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

type Props = { params: { locale: string; slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!isLocale(params.locale)) return {};
  const product = await cachedProduct(params.slug, params.locale);
  if (!product) return {};
  return pageMetadata({
    locale: params.locale,
    path: `/produit/${product.slug}`,
    title: product.name,
    description: product.description.slice(0, 155),
    image: product.variants[0]?.images[0],
  });
}

export default async function ProductPage({ params }: Props) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const dict = getDictionary(locale);
  const product = await cachedProduct(params.slug, locale);
  if (!product) notFound();
  const [similar, reviews, session] = await Promise.all([cachedSimilar(product, locale), getProductReviews(product.id), getServerSession(authOptions)]);
  const eligibility = await getEligibility(session?.user?.id, product.id);

  // Données structurées Product (schema.org) pour les résultats enrichis de Google.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: product.slug,
    category: dict.categories[product.category],
    brand: { '@type': 'Brand', name: 'Maison Sable' },
    material: dict.leathers[product.leather],
    color: product.variants.map((v) => dict.colors[v.color]).join(', '),
    image: product.variants.flatMap((v) => v.images).map((src) => `${SITE_URL}${src.startsWith('/') ? src : `/${src}`}`),
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/${locale}/produit/${product.slug}`,
      priceCurrency: 'EUR',
      price: (product.price / 100).toFixed(2),
      availability: totalStock(product) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
    // Note moyenne affichée par Google seulement s'il existe de vrais avis.
    ...(reviews.count > 0 && {
      aggregateRating: { '@type': 'AggregateRating', ratingValue: reviews.average, reviewCount: reviews.count, bestRating: 5, worstRating: 1 },
      review: reviews.items.slice(0, 5).map((r) => ({
        '@type': 'Review',
        author: { '@type': 'Person', name: r.author },
        datePublished: r.createdAt.slice(0, 10),
        name: r.title,
        reviewBody: r.body,
        reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
      })),
    }),
  };

  return (
    <div className="conteneur py-8 md:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <nav aria-label={dict.product.breadcrumb} className="mb-8 text-sm text-olive-dark">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href={`/${locale}`} className="hover:text-expresso">
              {dict.product.home}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/${locale}/collection?categorie=${product.category}`} className="hover:text-expresso">
              {dict.categories[product.category]}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-expresso">
            {product.name}
          </li>
        </ol>
      </nav>

      <ProductView product={product} rating={{ average: reviews.average, count: reviews.count }} />

      <ProductReviews locale={locale} dict={dict} productId={product.id} slug={product.slug} summary={reviews} eligibility={eligibility} />

      {similar.length > 0 && (
        <section aria-labelledby="titre-similaires" className="mt-28 border-t border-expresso pt-10">
          <h2 id="titre-similaires" className="mb-10 font-display text-4xl md:text-5xl">
            {dict.product.similar}
          </h2>
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((p, i) => (
              <Reveal as="li" key={p.id} delay={i * 0.06}>
                <ProductCard product={p} sizes="(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 90vw" />
              </Reveal>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
