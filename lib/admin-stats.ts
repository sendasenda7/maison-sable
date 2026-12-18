import 'server-only';
import { trusted } from 'mongoose';
import { connectDB } from './db';
import { Order } from './models/Order';
import { Product, type ProductDoc } from './models/Product';
import { LOW_STOCK_THRESHOLD, ORDER_STATUSES, REVENUE_MATCH } from './catalog';

/**
 * Indicateurs du tableau de bord.
 * Le chiffre d'affaires ne compte QUE les commandes payées et non annulées :
 * paiement en ligne validé, ou paiement à la livraison une fois la commande livrée.
 */
export async function getDashboardStats(days = 30) {
  await connectDB();
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (days - 1));

  const [totals] = await Order.aggregate<{ revenue: number; orders: number }>([
    { $match: REVENUE_MATCH },
    { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
  ]);

  const daily = await Order.aggregate<{ _id: string; revenue: number; orders: number }>([
    { $match: { ...REVENUE_MATCH, createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Europe/Paris' } },
        revenue: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
  ]);

  const byStatusRows = await Order.aggregate<{ _id: string; n: number }>([{ $group: { _id: '$status', n: { $sum: 1 } } }]);

  const lowStock = await Product.find({ 'variants.stock': trusted({ $lte: LOW_STOCK_THRESHOLD }) })
    .select('slug name variants')
    .lean<ProductDoc[]>();

  // Série continue jour par jour (les jours sans vente valent 0).
  const map = new Map(daily.map((d) => [d._id, d]));
  const series = Array.from({ length: days }, (_, i) => {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
    return { date: key, revenue: (map.get(key)?.revenue ?? 0) / 100, orders: map.get(key)?.orders ?? 0 };
  });

  const revenue = totals?.revenue ?? 0;
  const orders = totals?.orders ?? 0;
  const periodRevenue = series.reduce((s, d) => s + d.revenue, 0);

  return {
    revenue,
    orders,
    averageBasket: orders ? Math.round(revenue / orders) : 0,
    periodRevenue: Math.round(periodRevenue * 100),
    series,
    byStatus: ORDER_STATUSES.map((s) => ({ status: s, count: byStatusRows.find((r) => r._id === s)?.n ?? 0 })),
    lowStock: lowStock.flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= LOW_STOCK_THRESHOLD)
        .map((v) => ({ id: String(p._id), slug: p.slug, name: p.name.fr, color: v.color, stock: v.stock })),
    ),
  };
}
