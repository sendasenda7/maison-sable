import { trusted } from 'mongoose';
import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { formatDate, formatPrice, t } from '@/lib/i18n/format';
import { pageMetadata } from '@/lib/seo';
import { connectDB } from '@/lib/db';
import { Order, type OrderDoc } from '@/lib/models/Order';
import { Coupon, type CouponDoc } from '@/lib/models/Coupon';
import { AccountNav } from '@/components/account/AccountNav';
import { OrderTimeline } from '@/components/account/OrderTimeline';
import type { OrderStatus } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const dict = getDictionary(params.locale);
  return pageMetadata({ locale: params.locale, path: '/compte', title: dict.account.title, description: dict.account.orders, noIndex: true });
}

const statusTone: Record<string, string> = {
  en_attente: 'bg-ligne',
  confirmee: 'bg-olive/15',
  payee: 'bg-olive/20',
  preparee: 'bg-cognac/15',
  expediee: 'bg-cognac/25',
  livree: 'bg-olive/30',
  annulee: 'bg-[#9B2C1F]/15',
};

export default async function AccountPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const dict = getDictionary(locale);
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect(`/${locale}/connexion?callbackUrl=/${locale}/compte`);

  await connectDB();
  // Chaque client ne voit que SES commandes (filtre par identifiant de session).
  const orders = await Order.find({ user: session.user.id, status: trusted({ $ne: 'en_attente' }) })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean<OrderDoc[]>();
  // Codes promo encore utilisables, réservés à l'adresse du client.
  const coupons = session.user.email
    ? await Coupon.find({
        email: session.user.email.toLowerCase(),
        active: true,
        expiresAt: trusted({ $gt: new Date() }),
        $expr: trusted({ $lt: ['$uses', '$maxUses'] }),
      }).lean<CouponDoc[]>()
    : [];

  return (
    <div className="conteneur max-w-5xl py-12 md:py-16">
      <p className="surtitre">{dict.account.title}</p>
      <h1 className="mb-10 mt-3 font-display text-5xl md:text-6xl">{t(dict.account.hello, { name: session.user.name ?? '' })}</h1>
      <AccountNav locale={locale} dict={dict} current="orders" />

      {coupons.length > 0 && (
        <section aria-labelledby="titre-codes" className="mt-10">
          <h2 id="titre-codes" className="mb-4 font-display text-3xl">
            {dict.account.coupons}
          </h2>
          <ul className="flex flex-wrap gap-4">
            {coupons.map((c) => (
              <li key={String(c._id)} className="rounded-card border-2 border-dashed border-cognac bg-sable/50 px-5 py-4">
                <p className="font-mono text-lg font-medium tracking-wider text-cognac-dark" dir="ltr">
                  {c.code}
                </p>
                <p className="mt-1 text-sm">{t(dict.account.couponLine, { percent: c.percent, date: formatDate(c.expiresAt, locale) })}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <h2 className="mb-6 mt-10 font-display text-3xl">{dict.account.orders}</h2>
      {orders.length === 0 ? (
        <p className="carte p-8 text-center">{dict.account.noOrders}</p>
      ) : (
        <ul className="space-y-6">
          {orders.map((o) => (
            <li key={String(o._id)} className="carte p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ligne pb-4">
                <div>
                  <p className="font-medium">
                    {dict.order.number} {o.number}
                  </p>
                  <p className="text-sm text-olive-dark">
                    {formatDate(o.createdAt, locale)} · {o.paymentMethod === 'livraison' ? dict.checkout.cod : dict.checkout.card}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`rounded-full px-3 py-1 text-xs ${statusTone[o.status] ?? 'bg-ligne'}`}>{dict.status[o.status as keyof typeof dict.status]}</span>
                  <span className="font-medium tabular-nums">{formatPrice(o.total, locale)}</span>
                </div>
              </div>
              <OrderTimeline
                locale={locale}
                dict={dict}
                status={o.status as OrderStatus}
                paymentMethod={o.paymentMethod}
                carrier={o.carrier}
                trackingNumber={o.trackingNumber}
                shippedAt={o.shippedAt}
                deliveredAt={o.deliveredAt}
              />
              <ul className="mt-4 flex flex-wrap gap-4">
                {o.items.map((i) => (
                  <li key={`${i.slug}-${i.color}`} className="flex items-center gap-3">
                    {i.image && (
                      <div className="relative h-14 w-12 overflow-hidden rounded-md bg-ligne">
                        <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />
                      </div>
                    )}
                    <span className="text-sm">
                      {i.name} × {i.quantity}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
