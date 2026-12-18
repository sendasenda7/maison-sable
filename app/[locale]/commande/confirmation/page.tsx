import Link from 'next/link';
import { timingSafeEqual } from 'node:crypto';
import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { formatPrice, t } from '@/lib/i18n/format';
import { pageMetadata } from '@/lib/seo';
import { connectDB } from '@/lib/db';
import { Order, type OrderDoc } from '@/lib/models/Order';
import { fulfillCheckoutSession } from '@/lib/orders';
import { ClearCart } from '@/components/cart/ClearCart';
import { AutoRefresh } from '@/components/ui/AutoRefresh';

export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const dict = getDictionary(params.locale);
  return pageMetadata({ locale: params.locale, path: '/commande/confirmation', title: dict.order.confirmedTitle, description: dict.order.confirmedText, noIndex: true });
}

type Search = { session_id?: string; commande?: string; jeton?: string };

async function loadOrder(sp: Search) {
  // Paiement en ligne : retour depuis Stripe avec l'identifiant de session.
  if (sp.session_id) {
    if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sp.session_id)) return null;
    // Si le webhook n'est pas encore passé (ou n'est pas configuré en local),
    // on vérifie le paiement directement auprès de Stripe. Opération idempotente.
    try {
      await fulfillCheckoutSession(sp.session_id);
    } catch (error) {
      console.error('[confirmation]', error);
    }
    await connectDB();
    return Order.findOne({ stripeSessionId: sp.session_id }).lean<OrderDoc>();
  }
  // Paiement à la livraison : numéro de commande + jeton secret (impossible à deviner).
  if (sp.commande && sp.jeton && /^MS-[A-Z0-9-]{6,30}$/.test(sp.commande) && /^[A-Za-z0-9_-]{20,64}$/.test(sp.jeton)) {
    await connectDB();
    const order = await Order.findOne({ number: sp.commande }).select('+accessToken').lean<OrderDoc & { accessToken?: string }>();
    if (!order?.accessToken) return null;
    const a = Buffer.from(order.accessToken);
    const b = Buffer.from(sp.jeton);
    return a.length === b.length && timingSafeEqual(a, b) ? order : null;
  }
  return null;
}

export default async function ConfirmationPage({ params, searchParams }: { params: { locale: string }; searchParams: Search }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const dict = getDictionary(locale);
  if (!searchParams.session_id && !searchParams.commande) notFound();
  const order = await loadOrder(searchParams);

  if (!order) {
    return <p className="conteneur py-24 text-center font-display text-3xl">{dict.order.notFound}</p>;
  }

  const cod = order.paymentMethod === 'livraison';
  const paid = order.status !== 'en_attente' && order.status !== 'annulee';
  const title = cod ? dict.order.codTitle : paid ? dict.order.confirmedTitle : dict.order.pendingTitle;
  const text = cod ? t(dict.order.codText, { total: formatPrice(order.total, locale) }) : paid ? dict.order.confirmedText : dict.order.pendingText;

  return (
    <div className="conteneur max-w-3xl py-16 md:py-24">
      {paid ? <ClearCart /> : <AutoRefresh seconds={4} />}
      <p className="surtitre">{dict.order.confirmedKicker}</p>
      <h1 className="mt-4 font-display text-5xl leading-tight md:text-6xl">{title}</h1>
      <p className="mt-5 text-lg">{text}</p>

      <div className="carte mt-12 p-6 md:p-8">
        <div className="flex flex-wrap justify-between gap-3 text-sm text-olive-dark">
          <p>
            {dict.order.number} <span className="font-medium text-expresso">{order.number}</span>
          </p>
          <p>
            {dict.order.paymentLabel} : <span className="font-medium text-expresso">{cod ? dict.checkout.cod : dict.checkout.card}</span>
          </p>
        </div>
        <ul className="mt-6 divide-y divide-ligne">
          {order.items.map((item) => (
            <li key={`${item.slug}-${item.color}`} className="flex items-center gap-4 py-4">
              {item.image && (
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-ligne">
                  <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />
                </div>
              )}
              <div className="flex-1">
                <p className="font-display text-lg">{item.name}</p>
                <p className="text-sm text-olive-dark">
                  {dict.colors[item.color as keyof typeof dict.colors] ?? item.color} × {item.quantity}
                </p>
              </div>
              <p className="tabular-nums">{formatPrice(item.price * item.quantity, locale)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-ligne pt-4 text-sm">
          <div className="flex justify-between">
            <dt>{dict.cart.subtotal}</dt>
            <dd>{formatPrice(order.subtotal, locale)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between">
              <dt>
                {dict.cart.discount} ({order.promoCode})
              </dt>
              <dd>-{formatPrice(order.discount, locale)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt>{dict.cart.shipping}</dt>
            <dd>{order.shipping === 0 ? dict.cart.free : formatPrice(order.shipping, locale)}</dd>
          </div>
          <div className="flex justify-between border-t border-ligne pt-3 text-lg font-medium">
            <dt>{dict.cart.total}</dt>
            <dd>{formatPrice(order.total, locale)}</dd>
          </div>
        </dl>
      </div>

      {order.email && <p className="mt-6 text-sm text-olive-dark">{t(dict.order.emailNote, { email: order.email })}</p>}
      <Link href={`/${locale}`} className="btn-sombre mt-10">
        {dict.order.backHome}
      </Link>
    </div>
  );
}
