import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { t } from '@/lib/i18n/format';
import { pageMetadata } from '@/lib/seo';
import { cachedCategoryCounts, cachedFeaturedReviews, cachedNewArrivals } from '@/lib/cached';
import { CATEGORIES, type Category } from '@/lib/catalog';
import { Banner } from '@/components/layout/Banner';
import { Reveal } from '@/components/motion/Reveal';
import { Parallax } from '@/components/motion/Parallax';
import { TiltCard } from '@/components/motion/TiltCard';
import { Hero3D } from '@/components/three/Hero3D';
import { NewArrivals } from '@/components/home/NewArrivals';
import { NewsletterForm } from '@/components/home/NewsletterForm';
import { IconArrow, IconStar } from '@/components/ui/icons';

export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const dict = getDictionary(params.locale);
  return pageMetadata({ locale: params.locale, path: '', title: `${dict.meta.siteName} — ${dict.meta.tagline}`, description: dict.meta.description });
}

const categoryImages: Record<Category, string> = {
  sacs: '/images/site/categorie-sacs.webp',
  pochettes: '/images/site/categorie-pochettes.webp',
  portefeuilles: '/images/site/categorie-portefeuilles.webp',
  ceintures: '/images/site/categorie-ceintures.webp',
};

export default async function HomePage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const dict = getDictionary(locale);
  const h = dict.home;
  const [newArrivals, counts, reviews] = await Promise.all([
    cachedNewArrivals(locale),
    cachedCategoryCounts(),
    // Un souci de lecture des avis ne doit jamais casser l'accueil : la section est alors masquée.
    cachedFeaturedReviews(locale).catch(() => []),
  ]);

  return (
    <>
      {/* ───────── Couverture ───────── */}
      <section aria-labelledby="titre-couverture" className="relative overflow-hidden">
        <div className="conteneur flex items-center justify-between border-b border-expresso py-3 text-[11px] uppercase tracking-large">
          <span>{h.issue}</span>
          <span className="hidden sm:inline">{dict.meta.tagline}</span>
        </div>
        <div className="conteneur relative pb-16 pt-6 md:pb-24">
          <h1
            id="titre-couverture"
            className="relative z-10 select-none text-center font-display text-[clamp(56px,13.5vw,210px)] font-normal leading-[0.85] tracking-[-0.02em] [html[lang=ar]_&]:leading-[1.15]"
          >
            {dict.meta.siteName}
          </h1>

          <div className="mt-6 grid items-start gap-8 lg:-mt-10 lg:grid-cols-12 lg:gap-6">
            <ol className="order-3 grid grid-cols-2 gap-6 lg:order-1 lg:col-span-3 lg:mt-36 lg:grid-cols-1 lg:gap-10">
              {h.cover.map((c, i) => (
                <Reveal as="li" key={c.title} delay={0.1 * i}>
                  <p className="font-display text-5xl leading-none">0{i + 1}</p>
                  <p className="mt-2 text-[15px] leading-snug">
                    <span className="font-medium">{c.title}</span>
                    <br />
                    {c.text}
                  </p>
                </Reveal>
              ))}
            </ol>

            <div className="relative order-1 lg:order-2 lg:col-span-6">
              <div className="relative h-[340px] sm:h-[460px] lg:h-[640px]">
                <div className="absolute inset-x-[6%] bottom-[8%] top-[10%] rounded-[48%] bg-creme/70 blur-2xl" aria-hidden="true" />
                <Hero3D label={h.scene3d} posterAlt={h.scene3d} />
              </div>
              <p className="pointer-events-none relative z-10 mt-4 font-display text-4xl italic leading-none text-cognac-dark md:text-6xl lg:absolute lg:-start-16 lg:bottom-4 lg:mt-0">
                {h.heroPunch}
              </p>
            </div>

            <div className="order-2 flex flex-col gap-6 lg:order-3 lg:col-span-3 lg:mt-72">
              <p className="max-w-xs text-[15px] leading-relaxed">{h.heroText}</p>
              <Link href={`/${locale}/collection`} className="btn-sombre self-start">
                {h.cta} <IconArrow />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Banner items={dict.banner} />

      {/* ───────── Sommaire : catégories ───────── */}
      <section aria-labelledby="titre-sommaire" className="conteneur py-24 md:py-32">
        <div className="mb-12 flex flex-wrap items-baseline justify-between gap-4 border-b border-expresso pb-4">
          <h2 id="titre-sommaire" className="font-display text-6xl md:text-7xl">
            {h.summary}
          </h2>
          <span className="text-xs uppercase tracking-large">{h.summaryTag}</span>
        </div>
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:items-start lg:gap-6">
          {CATEGORIES.map((c, i) => {
            const layout = ['lg:col-span-5', 'lg:col-span-3 lg:mt-40', 'lg:col-span-4 lg:mt-12', 'lg:col-span-6 lg:col-start-4 lg:-mt-10'][i];
            const ratio = ['aspect-[4/5]', 'aspect-[3/4]', 'aspect-[4/5]', 'aspect-[16/9]'][i];
            return (
              <Reveal as="li" key={c} delay={0.08 * i} className={layout}>
                <TiltCard max={5}>
                  <Link href={`/${locale}/collection?categorie=${c}`} className="group block">
                    <div className={`relative overflow-hidden rounded-card shadow-doux ${ratio}`}>
                      <Image src={categoryImages[c]} alt={dict.categories[c]} fill sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105 motion-reduce:transition-none" />
                    </div>
                    <p className="mt-4 flex items-center justify-between text-sm uppercase tracking-[0.12em]" style={{ transform: 'translateZ(30px)' }}>
                      <span>
                        0{i + 1} — {dict.categories[c]}
                      </span>
                      <span className="text-olive-dark">{t(h.pieces, { n: counts[c] })}</span>
                    </p>
                  </Link>
                </TiltCard>
              </Reveal>
            );
          })}
        </ul>
      </section>

      {newArrivals.length > 0 && <NewArrivals products={newArrivals} />}

      {/* ───────── Porté en ville ───────── */}
      <section aria-labelledby="titre-ville" className="conteneur grid grid-cols-1 items-center gap-10 py-24 md:grid-cols-12 md:py-32">
        <Parallax offset={50} className="relative h-[520px] overflow-hidden rounded-card md:col-span-5 md:h-[720px]">
          <Image src="/images/site/hero.webp" alt={h.cityTitle} fill sizes="(min-width: 768px) 40vw, 100vw" className="scale-110 object-cover object-[60%_50%]" />
        </Parallax>
        <Reveal className="md:col-span-6 md:col-start-7">
          <p className="surtitre">{h.cityKicker}</p>
          <h2 id="titre-ville" className="mt-4 font-display text-5xl leading-[1.05] md:text-7xl">
            {h.cityTitle}
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed">{h.cityText}</p>
          <Link href={`/${locale}/collection?categorie=sacs`} className="btn-contour mt-8">
            {dict.categories.sacs} <IconArrow />
          </Link>
        </Reveal>
      </section>

      {/* ───────── L'atelier ───────── */}
      <section aria-labelledby="titre-atelier" className="border-t border-ligne">
        <div className="conteneur grid grid-cols-1 items-center gap-14 py-24 md:py-32 lg:grid-cols-12">
          <div className="relative h-[560px] lg:col-span-6 lg:h-[680px]">
            <Parallax offset={30} className="absolute start-0 top-0 h-[78%] w-[80%] overflow-hidden rounded-card shadow-doux">
              <Image src="/images/site/atelier-mains.webp" alt={h.atelierTitleA} fill sizes="(min-width: 1024px) 40vw, 80vw" className="scale-110 object-cover" />
            </Parallax>
            <Parallax offset={-40} className="absolute bottom-0 end-0 h-[44%] w-[48%] overflow-hidden rounded-card border-[10px] border-sable shadow-flottant">
              <Image src="/images/site/atelier-lieu.webp" alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="scale-110 object-cover" />
            </Parallax>
          </div>
          <Reveal className="lg:col-span-5 lg:col-start-8">
            <p className="surtitre">{h.atelierKicker}</p>
            <h2 id="titre-atelier" className="mt-4 font-display text-5xl leading-[1.05] md:text-6xl">
              {h.atelierTitleA} <em className="text-cognac-dark">{h.atelierTitleB}</em> {h.atelierTitleC}
            </h2>
            <p className="mt-6 leading-relaxed">{h.atelierP1}</p>
            <p className="mt-4 leading-relaxed">{h.atelierP2}</p>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-expresso pt-6">
              {h.stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-xs">{s.label}</dt>
                  <dd className="font-display text-3xl md:text-4xl">{s.value}</dd>
                </div>
              ))}
            </dl>
            <Link href={`/${locale}/a-propos`} className="btn-primaire mt-10">
              {h.atelierCta}
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ───────── Avis de clients (vrais avis publiés, masqué tant qu'il n'y en a pas) ───────── */}
      {reviews.length > 0 && (
        <section aria-labelledby="titre-avis" className="bg-expresso py-24 text-creme md:py-28">
          <div className="conteneur">
            <div className="mb-14 flex flex-wrap items-baseline justify-between gap-4">
              <h2 id="titre-avis" className="font-display text-5xl md:text-6xl">
                {h.reviewsTitle}
              </h2>
              <span className="rounded-full border border-ligne px-3 py-1.5 text-xs uppercase tracking-wider text-ligne">{h.reviewsTag}</span>
            </div>
            <ul className="grid gap-12 md:grid-cols-3">
              {reviews.map((r, i) => (
                <Reveal as="li" key={r.id} delay={0.1 * i}>
                  <figure className="border-t border-white/25 pt-6">
                    <p className="flex gap-1 text-cognac-light" role="img" aria-label={t(dict.reviews.stars, { n: r.rating })}>
                      {Array.from({ length: 5 }, (_, n) => (
                        <IconStar key={n} filled={n < r.rating} />
                      ))}
                    </p>
                    <blockquote className="mt-4" dir="auto">
                      <p className="font-display text-2xl leading-snug">{r.title}</p>
                      <p className="mt-3 line-clamp-4 leading-relaxed text-sable">{r.body}</p>
                    </blockquote>
                    <figcaption className="mt-5 text-sm text-ligne">
                      {r.author}
                      {r.productSlug && (
                        <>
                          {' — '}
                          <Link href={`/${locale}/produit/${r.productSlug}#avis`} className="underline underline-offset-4 hover:text-creme">
                            {r.productName}
                          </Link>
                        </>
                      )}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ───────── Newsletter ───────── */}
      <section aria-labelledby="titre-lettre" className="conteneur grid grid-cols-1 gap-12 py-24 md:grid-cols-12 md:items-end md:py-28">
        <div className="md:col-span-6">
          <p className="surtitre">{h.newsletterKicker}</p>
          <h2 id="titre-lettre" className="mt-4 font-display text-5xl leading-[1.05] md:text-6xl">
            {h.newsletterTitle} <em>{h.newsletterTitleEm}</em>
          </h2>
          <p className="mt-5 max-w-md leading-relaxed">{h.newsletterText}</p>
        </div>
        <div className="md:col-span-5 md:col-start-8">
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
