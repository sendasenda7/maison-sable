import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { getPageContent } from '@/lib/i18n/pages';
import { pageMetadata } from '@/lib/seo';
import { CREDITS } from '@/lib/credits';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const c = getPageContent(params.locale).credits;
  return pageMetadata({ locale: params.locale, path: '/credits-photos', title: c.title, description: c.intro });
}

export default function CreditsPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const c = getPageContent(params.locale).credits;
  const sourceName = { unsplash: 'Unsplash', banque: c.stock, ia: c.generated };

  return (
    <div className="conteneur py-12 md:py-20">
      <h1 className="font-display text-5xl md:text-7xl">{c.title}</h1>
      <p className="mb-14 mt-6 max-w-2xl text-lg leading-relaxed">{c.intro}</p>
      <ul className="space-y-12">
        {CREDITS.map((credit) => (
          <li key={credit.files[0]} className="border-t border-ligne pt-6">
            <p className="font-display text-2xl">{credit.author ?? sourceName[credit.source]}</p>
            <p className="mt-1 text-sm text-olive-dark">
              {c.sourceLabel} : {credit.source === 'unsplash' ? <a href="https://unsplash.com" className="lien" rel="noopener noreferrer" target="_blank">Unsplash</a> : sourceName[credit.source]} · {c.usage} : {credit.usage}
            </p>
            <ul className="mt-5 flex flex-wrap gap-3">
              {credit.files.map((f) => (
                <li key={f} className="relative h-20 w-24 overflow-hidden rounded-lg bg-ligne">
                  <Image src={f === 'og.jpg' ? '/og.jpg' : `/images/${f}`} alt="" fill sizes="96px" className="object-cover" />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
