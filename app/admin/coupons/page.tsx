import type { Metadata } from 'next';
import { connectDB } from '@/lib/db';
import { Coupon, type CouponDoc } from '@/lib/models/Coupon';
import { formatDate, formatPrice } from '@/lib/i18n/format';
import { CouponCreateForm, CouponToggle } from '@/components/admin/CouponAdmin';

export const metadata: Metadata = { title: 'Codes promo' };
export const dynamic = 'force-dynamic';

const kindLabel = { bienvenue: 'Bienvenue (compte)', newsletter: 'Bienvenue (newsletter)', manuel: 'Manuel' } as const;

function status(c: CouponDoc) {
  if (!c.active) return { label: 'Désactivé', tone: 'bg-ligne' };
  if (new Date(c.expiresAt).getTime() <= Date.now()) return { label: 'Expiré', tone: 'bg-[#9B2C1F]/15' };
  if (c.uses >= c.maxUses) return { label: 'Utilisé', tone: 'bg-cognac/20' };
  return { label: 'Actif', tone: 'bg-olive/20' };
}

export default async function AdminCoupons() {
  await connectDB();
  const coupons = await Coupon.find().sort({ createdAt: -1 }).limit(300).lean<CouponDoc[]>();

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-display text-4xl md:text-5xl">Codes promo</h1>
        <p className="mt-2 max-w-3xl text-olive-dark">
          Chaque nouveau client (compte ou newsletter) reçoit automatiquement par e-mail un code unique de -10 %, valable 30 jours, utilisable une fois et réservé à son adresse.
          Vous pouvez aussi créer vos propres codes ci-dessous et les envoyer à vos clients.
        </p>
      </header>

      <h2 className="mb-4 font-display text-2xl">Créer un code</h2>
      <CouponCreateForm />

      <h2 className="mb-4 mt-12 font-display text-2xl">Tous les codes ({coupons.length})</h2>
      <div className="overflow-x-auto rounded-card border border-ligne bg-white">
        <table className="w-full min-w-[880px] text-sm">
          <caption className="sr-only">Liste des codes promo</caption>
          <thead className="bg-sable/60 text-olive-dark">
            <tr>
              {['Code', 'Remise', 'Expire le', 'Utilisations', 'Réservé à', 'Origine', 'État', ''].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 text-start font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {coupons.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-olive-dark">
                  Aucun code pour le moment.
                </td>
              </tr>
            )}
            {coupons.map((c) => {
              const s = status(c);
              return (
                <tr key={String(c._id)} className="border-t border-ligne">
                  <td className="px-4 py-3 font-mono font-medium" dir="ltr">
                    {c.code}
                  </td>
                  <td className="px-4 py-3">
                    -{c.percent} %{c.minSubtotal > 0 && <span className="block text-xs text-olive-dark">dès {formatPrice(c.minSubtotal)}</span>}
                  </td>
                  <td className="px-4 py-3">{formatDate(c.expiresAt)}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {c.uses} / {c.maxUses}
                  </td>
                  <td className="px-4 py-3">{c.email ?? 'Tous'}</td>
                  <td className="px-4 py-3">{kindLabel[c.kind]}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${s.tone}`}>{s.label}</span>
                  </td>
                  <td className="px-4 py-3 text-end">
                    <CouponToggle id={String(c._id)} active={c.active} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
