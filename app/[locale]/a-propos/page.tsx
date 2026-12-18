import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { getPageContent } from '@/lib/i18n/pages';
import { pageMetadata } from '@/lib/seo';
import { Reveal } from '@/components/motion/Reveal';
import { Parallax } from '@/components/motion/Parallax';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const c = getPageContent(params.locale).about;
  return pageMetadata({ locale: params.locale, path: '/a-propos', title: c.title, description: c.intro, image: '/images/site/atelier-lieu.webp' });
}

const images = ['/images/site/atelier-lieu.webp', '/images/site/apropos-artisan.webp', '/images/site/atelier-mains.webp'];

export default function AboutPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const dict = getDictionary(locale);
  const c = getPageContent(locale).about;

  return (
    <>
      <header className="conteneur py-12 md:py-20">
        <p className="surtitre">{dict.meta.siteName}</p>
        <h1 className="mt-3 font-display text-6xl md:text-[120px] md:leading-[0.95]">{c.title}</h1>
        <p className="mt-8 max-w-2xl text-xl leading-relaxed">{c.intro}</p>
      </header>

      <Parallax offset={60} className="relative mx-auto h-[420px] max-w-[1440px] overflow-hidden md:h-[640px]">
        <Image src={images[0]} alt={c.title} fill priority sizes="100vw" className="scale-110 object-cover" />
      </Parallax>

      <div className="conteneur space-y-24 py-24 md:space-y-32 md:py-32">
        {c.sections.map((s, i) => (
          <section key={s.h} className="grid items-center gap-10 md:grid-cols-12">
            <Reveal className={`md:col-span-5 ${i % 2 ? 'md:order-2 md:col-start-8' : ''}`}>
              <p className="font-display text-6xl text-cognac-dark">0{i + 1}</p>
              <h2 className="mt-3 font-display text-4xl md:text-5xl">{s.h}</h2>
              {s.p.map((p) => (
                <p key={p} className="mt-5 leading-relaxed">
                  {p}
                </p>
              ))}
            </Reveal>
            {i > 0 && (
              <Parallax offset={40} className={`relative h-[420px] overflow-hidden rounded-card shadow-doux md:col-span-6 md:h-[560px] ${i % 2 ? 'md:order-1 md:col-start-1' : 'md:col-start-7'}`}>
                <Image src={images[i]} alt={s.h} fill sizes="(min-width: 768px) 50vw, 100vw" className="scale-110 object-cover" />
              </Parallax>
            )}
          </section>
        ))}
      </div>

      <section className="bg-expresso py-24 text-center text-creme md:py-32">
        <div className="conteneur max-w-4xl">
          <p className="font-display text-4xl italic leading-tight md:text-6xl">{c.quote}</p>
          <Link href={`/${locale}/collection`} className="btn-primaire mt-12">
            {dict.home.cta}
          </Link>
        </div>
      </section>
    </>
  );
}
