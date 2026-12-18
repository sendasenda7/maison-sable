import type { Metadata } from 'next';
import Link from 'next/link';
import { connectDB } from '@/lib/db';
import { Order, type OrderDoc } from '@/lib/models/Order';
import { formatPrice } from '@/lib/i18n/format';
import fr from '@/lib/i18n/dictionaries/fr';
import { ORDER_STATUSES, type OrderStatus } from '@/lib/catalog';
import { OrderStatusSelect } from '@/components/admin/OrderStatusSelect';

export const metadata: Metadata = { title: 'Commandes' };
export const dynamic = 'force-dynamic';

export default async function AdminOrders({ searchParams }: { searchParams: { statut?: string } }) {
  const filter = ORDER_STATUSES.includes(searchParams.statut as OrderStatus) ? (searchParams.statut as OrderStatus) : undefined;
  await connectDB();
  const orders = await Order.find(filter ? { status: filter } : {})
    .sort({ createdAt: -1 })
    .limit(200)
    .lean<OrderDoc[]>();

  return (
    <div>
      <h1 className="font-display text-4xl md:text-5xl">Commandes</h1>
      <p className="mb-6 mt-2 text-olive-dark">En ligne : payée → préparée → expédiée → livrée. À la livraison : confirmée → préparée → expédiée → livrée (le CA est compté à la livraison).</p>

      <nav aria-label="Filtrer par statut" className="mb-6 flex flex-wrap gap-2">
        {[undefined, ...ORDER_STATUSES].map((s) => (
          <Link
            key={s ?? 'toutes'}
            href={s ? `/admin/commandes?statut=${s}` : '/admin/commandes'}
            aria-current={s === filter ? 'page' : undefined}
            className={`min-h-[40px] rounded-full border px-4 py-2 text-sm ${s === filter ? 'border-expresso bg-expresso text-creme' : 'border-ligne bg-white hover:border-expresso'}`}
          >
            {s ? fr.status[s] : 'Toutes'}
          </Link>
        ))}
      </nav>

      <div className="overflow-x-auto rounded-card border border-ligne bg-white">
        <table className="w-full min-w-[860px] text-sm">
          <caption className="sr-only">Liste des commandes</caption>
          <thead className="bg-sable/60 text-olive-dark">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-normal">Commande</th>
              <th scope="col" className="px-4 py-3 text-start font-normal">Statut</th>
              <th scope="col" className="px-4 py-3 text-start font-normal">Client</th>
              <th scope="col" className="px-4 py-3 text-start font-normal">Articles</th>
              <th scope="col" className="px-4 py-3 text-end font-normal">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-olive-dark">
                  Aucune commande.
                </td>
              </tr>
            )}
            {orders.map((o) => (
              <tr key={String(o._id)} className="border-t border-ligne align-top">
                <td className="px-4 py-3">
                  <p className="whitespace-nowrap font-medium">{o.number}</p>
                  <p className="whitespace-nowrap text-olive-dark">{new Date(o.createdAt).toLocaleDateString('fr-FR')}</p>
                  <span className={`mt-1 inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs ${o.paymentMethod === 'livraison' ? 'bg-olive/15' : 'bg-cognac/15'}`}>
                    {o.paymentMethod === 'livraison' ? 'À la livraison' : 'En ligne'}
                  </span>
                  {o.isDemo && <span className="ms-2 rounded bg-sable px-1.5 py-0.5 text-[11px] text-olive-dark">démo</span>}
                </td>
                <td className="px-4 py-3">
                  <OrderStatusSelect id={String(o._id)} status={o.status as OrderStatus} paymentMethod={o.paymentMethod === 'livraison' ? 'livraison' : 'carte'} carrier={o.carrier} trackingNumber={o.trackingNumber} label={`Statut de la commande ${o.number}`} />
                </td>
                <td className="px-4 py-3">
                  {o.shippingAddress?.name || '—'}
                  <br />
                  <span className="break-all text-olive-dark">{o.email ?? ''}</span>
                  {o.phone && (
                    <>
                      <br />
                      <span className="text-olive-dark">{o.phone}</span>
                    </>
                  )}
                  {o.shippingAddress?.city && (
                    <>
                      <br />
                      <span className="text-olive-dark">
                        {o.shippingAddress.postalCode} {o.shippingAddress.city}
                      </span>
                    </>
                  )}
                </td>
                <td className="px-4 py-3">
                  {o.items.map((i) => (
                    <p key={`${i.slug}-${i.color}`}>
                      {i.name} ({fr.colors[i.color as keyof typeof fr.colors] ?? i.color}) × {i.quantity}
                    </p>
                  ))}
                </td>
                <td className="px-4 py-3 text-end tabular-nums">{formatPrice(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
