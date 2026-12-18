import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { getPageContent } from '@/lib/i18n/pages';
import { pageMetadata } from '@/lib/seo';
import { ContactForm } from '@/components/contact/ContactForm';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const c = getPageContent(params.locale).contact;
  return pageMetadata({ locale: params.locale, path: '/contact', title: c.title, description: c.intro });
}

export default function ContactPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const c = getPageContent(params.locale).contact;
  return (
    <div className="conteneur grid gap-14 py-12 md:grid-cols-12 md:py-20">
      <div className="md:col-span-5">
        <h1 className="font-display text-6xl md:text-7xl">{c.title}</h1>
        <p className="mt-6 text-lg leading-relaxed">{c.intro}</p>
        <ul className="mt-8 space-y-2">
          {c.details.map((d) => (
            <li key={d} dir="auto">
              {d}
            </li>
          ))}
        </ul>
        <div className="relative mt-10 hidden h-80 overflow-hidden rounded-card md:block">
          <Image src="/images/site/atelier-mains.webp" alt="" fill sizes="40vw" className="object-cover" />
        </div>
      </div>
      <div className="carte p-6 md:col-span-7 md:p-10">
        <ContactForm />
      </div>
    </div>
  );
}
