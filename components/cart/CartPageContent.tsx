'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart } from '../providers/CartProvider';
import { useI18n } from '../providers/I18nProvider';
import { CartLines } from './CartLines';
import { CheckoutButton, FreeShippingBar, PromoForm, TotalsTable } from './CartSummary';
import { Skeleton } from '../ui/Skeleton';

export function CartPageContent() {
  const { items } = useCart();
  const { locale, dict } = useI18n();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []); // le panier vient du stockage local : rendu après montage

  if (!ready) {
    return (
      <div className="grid gap-10 lg:grid-cols-12" role="status">
        <Skeleton className="h-64 lg:col-span-8" />
        <Skeleton className="h-80 lg:col-span-4" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-6 py-20 text-center">
        <p className="font-display text-3xl">{dict.cart.empty}</p>
        <Link href={`/${locale}/collection`} className="btn-primaire">
          {dict.cart.emptyCta}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <section className="lg:col-span-7" aria-label={dict.cart.title}>
        <CartLines />
        <Link href={`/${locale}/collection`} className="lien mt-6 inline-block text-sm">
          {dict.cart.continue}
        </Link>
      </section>
      <aside className="lg:col-span-5" aria-label={dict.cart.total}>
        <div className="carte space-y-6 p-6 md:p-8 lg:sticky lg:top-28">
          <FreeShippingBar />
          <PromoForm />
          <TotalsTable />
          <CheckoutButton />
        </div>
      </aside>
    </div>
  );
}
