import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { getPageContent } from '@/lib/i18n/pages';
import { pageMetadata } from '@/lib/seo';
import { TextPage } from '@/components/layout/TextPage';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const c = getPageContent(params.locale).shipping;
  return pageMetadata({ locale: params.locale, path: '/livraison-retours', title: c.title, description: c.intro });
}

export default function Page({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const c = getPageContent(params.locale).shipping;
  return <TextPage title={c.title} intro={c.intro} sections={c.sections} />;
}
