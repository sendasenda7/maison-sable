/**
 * Règles de prix partagées. Le client s'en sert pour l'affichage,
 * mais le serveur recalcule toujours tout à partir des prix en base
 * et revérifie le coupon dans la base avant chaque commande.
 */

export const FREE_SHIPPING_THRESHOLD = 8000; // 80 € en centimes
export const SHIPPING_COST = 590; // 5,90 €

/** Coupon appliqué au panier (valeurs renvoyées par le serveur après vérification). */
export type AppliedPromo = { code: string; percent: number; minSubtotal: number; expiresAt: string };

export type Totals = { subtotal: number; discount: number; shipping: number; total: number; promoCode: string | null };

export function computeTotals(lines: { price: number; quantity: number }[], promo?: Pick<AppliedPromo, 'code' | 'percent' | 'minSubtotal'> | null): Totals {
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const applies = Boolean(promo && promo.percent > 0 && subtotal >= (promo.minSubtotal ?? 0));
  const discount = applies ? Math.round((subtotal * promo!.percent) / 100) : 0;
  const afterDiscount = subtotal - discount;
  const shipping = subtotal === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  return { subtotal, discount, shipping, total: afterDiscount + shipping, promoCode: applies ? promo!.code : null };
}

/** Format des codes : lettres, chiffres et tirets, 4 à 30 caractères. */
export const normalizeCode = (code: string | null | undefined) => (code ?? '').trim().toUpperCase().replace(/\s+/g, '');
export const isCodeShape = (code: string) => /^[A-Z0-9-]{4,30}$/.test(code);
