import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { getPageContent } from '@/lib/i18n/pages';
import { pageMetadata } from '@/lib/seo';
import { Reveal } from '@/components/motion/Reveal';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const c = getPageContent(params.locale).faq;
  return pageMetadata({ locale: params.locale, path: '/faq', title: c.title, description: c.intro });
}

export default function FaqPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const c = getPageContent(params.locale).faq;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  };

  return (
    <div className="conteneur max-w-4xl py-12 md:py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <h1 className="font-display text-5xl md:text-7xl">{c.title}</h1>
      <p className="mb-12 mt-5 text-lg">{c.intro}</p>
      <div className="border-t border-expresso">
        {c.items.map((item, i) => (
          <Reveal key={item.q} delay={Math.min(i, 4) * 0.04}>
            {/* <details> : accessible au clavier et aux lecteurs d'écran sans JavaScript. */}
            <details className="group border-b border-ligne">
              <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-xl md:text-2xl [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="text-2xl transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed">{item.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
