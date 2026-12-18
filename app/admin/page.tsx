import Link from 'next/link';
import type { Metadata } from 'next';
import { getDashboardStats } from '@/lib/admin-stats';
import { formatPrice } from '@/lib/i18n/format';
import fr from '@/lib/i18n/dictionaries/fr';
import { RevenueChart, StatusChart } from '@/components/admin/DashboardCharts';

export const metadata: Metadata = { title: 'Tableau de bord' };
export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const stats = await getDashboardStats(30);
  const tiles = [
    { label: 'Chiffre d’affaires', value: formatPrice(stats.revenue), note: 'Payées en ligne, ou livrées si paiement à la livraison' },
    { label: 'Commandes payées', value: String(stats.orders), note: 'Depuis l’ouverture' },
    { label: 'Panier moyen', value: formatPrice(stats.averageBasket), note: 'CA ÷ commandes payées' },
    { label: 'CA sur 30 jours', value: formatPrice(stats.periodRevenue), note: 'Période glissante' },
  ];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-display text-4xl md:text-5xl">Tableau de bord</h1>
        <p className="mt-2 text-olive-dark">Vue d’ensemble de la boutique.</p>
      </header>

      <section aria-label="Indicateurs clés" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-card border border-ligne bg-white p-6">
            <p className="text-sm text-olive-dark">{t.label}</p>
            <p className="mt-2 font-display text-4xl tabular-nums">{t.value}</p>
            <p className="mt-2 text-xs text-olive-dark">{t.note}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-card border border-ligne bg-white p-6 xl:col-span-2" aria-labelledby="titre-ca">
          <h2 id="titre-ca" className="mb-4 font-display text-2xl">
            Chiffre d’affaires — 30 derniers jours
          </h2>
          <RevenueChart data={stats.series} />
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-olive-dark">Voir les données en tableau</summary>
            <div className="mt-3 max-h-64 overflow-auto">
              <table className="w-full text-start">
                <thead>
                  <tr className="border-b border-ligne text-olive-dark">
                    <th className="py-2 text-start font-normal">Jour</th>
                    <th className="py-2 text-end font-normal">CA</th>
                    <th className="py-2 text-end font-normal">Commandes</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.series.map((d) => (
                    <tr key={d.date} className="border-b border-ligne/60">
                      <td className="py-1.5">{d.date}</td>
                      <td className="py-1.5 text-end tabular-nums">{formatPrice(Math.round(d.revenue * 100))}</td>
                      <td className="py-1.5 text-end tabular-nums">{d.orders}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>

        <section className="rounded-card border border-ligne bg-white p-6" aria-labelledby="titre-statuts">
          <h2 id="titre-statuts" className="mb-4 font-display text-2xl">
            Commandes par statut
          </h2>
          <StatusChart data={stats.byStatus.map((s) => ({ label: fr.status[s.status], count: s.count }))} />
        </section>
      </div>

      <section className="rounded-card border border-ligne bg-white p-6" aria-labelledby="titre-stock">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="titre-stock" className="font-display text-2xl">
            Alertes de stock bas
          </h2>
          <span className="rounded-full bg-cognac/15 px-3 py-1 text-sm">{stats.lowStock.length} alerte(s)</span>
        </div>
        {stats.lowStock.length === 0 ? (
          <p className="text-olive-dark">Tous les stocks sont au-dessus du seuil.</p>
        ) : (
          <ul className="divide-y divide-ligne">
            {stats.lowStock.map((s) => (
              <li key={`${s.id}-${s.color}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  <span className="me-2 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium" style={{ background: s.stock === 0 ? '#F3D9D5' : '#F4E3CF' }}>
                    <span aria-hidden="true">{s.stock === 0 ? '⛔' : '⚠'}</span>
                    {s.stock === 0 ? 'Épuisé' : 'Stock bas'}
                  </span>
                  {s.name} — {fr.colors[s.color as keyof typeof fr.colors]}
                </span>
                <span className="flex items-center gap-4">
                  <span className="tabular-nums">{s.stock} en stock</span>
                  <Link href={`/admin/produits/${s.id}`} className="lien text-sm">
                    Réapprovisionner
                  </Link>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
