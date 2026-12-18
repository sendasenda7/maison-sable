import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const dict = getDictionary(params.locale);
  return pageMetadata({ locale: params.locale, path: '/commande', title: dict.checkout.title, description: dict.meta.description, noIndex: true });
}

export default function CheckoutPage({ params, searchParams }: { params: { locale: string }; searchParams: { annule?: string } }) {
  if (!isLocale(params.locale)) notFound();
  const dict = getDictionary(params.locale);
  return (
    <div className="conteneur py-12 md:py-16">
      <h1 className="mb-10 border-b border-expresso pb-6 font-display text-5xl md:text-7xl">{dict.checkout.title}</h1>
      {searchParams.annule && (
        <p role="status" className="mb-8 rounded-lg bg-cognac/10 px-5 py-4">
          {dict.order.cancelled}
        </p>
      )}
      <CheckoutForm />
    </div>
  );
}
