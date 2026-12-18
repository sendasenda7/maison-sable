import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { AuthPage } from '@/components/auth/AuthPage';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const dict = getDictionary(params.locale);
  return pageMetadata({ locale: params.locale, path: '/reinitialiser', title: dict.auth.resetTitle, description: dict.auth.resetIntro, noIndex: true });
}

export default function Page({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  return <AuthPage mode="reset" dict={getDictionary(params.locale)} />;
}
