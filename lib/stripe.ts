import 'server-only';
import Stripe from 'stripe';

let client: Stripe | null = null;

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY manquante : ajoutez-la dans .env.local');
  // Garde-fou : cette boutique de démonstration refuse de fonctionner avec une clé réelle.
  if (!key.startsWith('sk_test_')) throw new Error('Seules les clés Stripe de test (sk_test_…) sont acceptées.');
  client ??= new Stripe(key, { typescript: true, appInfo: { name: 'Maison Sable (démo)' } });
  return client;
}

/** Crée un coupon Stripe une seule fois par pourcentage, puis le réutilise. */
export async function ensureCoupon(code: string, percent: number): Promise<string> {
  const stripe = getStripe();
  try {
    const existing = await stripe.coupons.retrieve(code);
    return existing.id;
  } catch {
    const created = await stripe.coupons.create({ id: code, percent_off: percent, duration: 'once', name: `Code promo -${percent} %` });
    return created.id;
  }
}
