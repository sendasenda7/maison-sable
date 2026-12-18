/** Référentiels partagés par le serveur, le client et la validation. */

export const CATEGORIES = ['sacs', 'pochettes', 'portefeuilles', 'ceintures'] as const;
export type Category = (typeof CATEGORIES)[number];

export const COLORS = {
  cognac: '#9A5B34',
  expresso: '#3B261C',
  noir: '#1E1A18',
  olive: '#6B6B4E',
  sable: '#D2B48C',
  petrole: '#1F4F55',
} as const;
export type ColorCode = keyof typeof COLORS;
export const COLOR_CODES = Object.keys(COLORS) as ColorCode[];

export const LEATHERS = ['lisse', 'graine', 'tresse', 'vegetal'] as const;
export type Leather = (typeof LEATHERS)[number];

// en_attente : paiement en ligne non finalisé · confirmee : commande « paiement à la livraison » reçue
export const ORDER_STATUSES = ['en_attente', 'confirmee', 'payee', 'preparee', 'expediee', 'livree', 'annulee'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ['carte', 'livraison'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/**
 * Statuts comptés dans le chiffre d'affaires : commandes payées et non annulées.
 * Paiement en ligne : payé dès la validation Stripe. Paiement à la livraison : payé une fois « livrée ».
 */
/** Statuts qu'un admin peut choisir pour une commande (le statut actuel est toujours inclus). */
export function allowedStatuses(current: OrderStatus, paymentMethod: PaymentMethod): OrderStatus[] {
  if (current === 'annulee') return ['annulee'];
  if (paymentMethod === 'carte' && current === 'en_attente') return ['en_attente', 'annulee'];
  const flow: OrderStatus[] =
    paymentMethod === 'livraison'
      ? ['confirmee', 'preparee', 'expediee', 'livree', 'annulee']
      : ['payee', 'preparee', 'expediee', 'livree', 'annulee'];
  return flow.includes(current) ? flow : [current, ...flow];
}

export const REVENUE_STATUSES: OrderStatus[] = ['payee', 'preparee', 'expediee', 'livree'];
export const REVENUE_MATCH = {
  $or: [
    { paymentMethod: { $ne: 'livraison' }, status: { $in: REVENUE_STATUSES } },
    { paymentMethod: 'livraison', status: 'livree' },
  ],
};

export const LOW_STOCK_THRESHOLD = 3;
export const PAGE_SIZE = 9;

export const SHIPPING_COUNTRIES = ['FR', 'BE', 'CH', 'LU', 'MC', 'TN'] as const;

/** Transporteurs proposés à l'expédition, avec le lien de suivi public de chacun. */
export const CARRIERS = {
  colissimo: { name: 'Colissimo', url: (n: string) => `https://www.laposte.fr/outils/suivre-vos-envois?code=${encodeURIComponent(n)}` },
  chronopost: { name: 'Chronopost', url: (n: string) => `https://www.chronopost.fr/tracking-no-cms/suivi-page?listeNumerosLT=${encodeURIComponent(n)}` },
  dhl: { name: 'DHL Express', url: (n: string) => `https://www.dhl.com/fr-fr/home/tracking.html?tracking-id=${encodeURIComponent(n)}` },
  aramex: { name: 'Aramex', url: (n: string) => `https://www.aramex.com/track/results?ShipmentNumber=${encodeURIComponent(n)}` },
  rapidposte: { name: 'Rapid-Poste', url: (n: string) => `https://www.rapidposte.poste.tn/fr/Item_Events.asp?ItemId=${encodeURIComponent(n)}` },
  coursier: { name: 'Coursier Maison Sable', url: null },
} as const;
export type Carrier = keyof typeof CARRIERS;
export const CARRIER_KEYS = Object.keys(CARRIERS) as Carrier[];

export function trackingUrl(carrier?: string | null, number?: string | null): string | null {
  if (!carrier || !number || !(carrier in CARRIERS)) return null;
  const c = CARRIERS[carrier as Carrier];
  return c.url ? c.url(number) : null;
}
