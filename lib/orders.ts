import 'server-only';
import { trusted } from 'mongoose';
import type Stripe from 'stripe';
import { connectDB } from './db';
import { Order } from './models/Order';
import { Product } from './models/Product';
import { getStripe } from './stripe';
import { sendOrderConfirmationEmail } from './email';
import { revalidateTag } from 'next/cache';

export function newOrderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `MS-${ymd}-${rand}`;
}

type StockLine = { product: unknown; color: string; quantity: number };

/**
 * Retire le stock de façon atomique : chaque ligne n'est décrémentée que s'il reste assez de pièces.
 * Si une ligne échoue, les lignes déjà retirées sont remises. Renvoie false en cas de stock insuffisant.
 */
export async function reserveStock(items: StockLine[]): Promise<boolean> {
  const done: StockLine[] = [];
  for (const item of items) {
    const res = await Product.updateOne(
      { _id: item.product, variants: trusted({ $elemMatch: { color: item.color, stock: { $gte: item.quantity } } }) },
      { $inc: { 'variants.$.stock': -item.quantity } },
    );
    if (res.modifiedCount !== 1) {
      await releaseStock(done);
      return false;
    }
    done.push(item);
  }
  return true;
}

/** Remet en stock les articles d'une commande (annulation). */
export async function releaseStock(items: StockLine[]) {
  for (const item of items) {
    await Product.updateOne(
      { _id: item.product, 'variants.color': item.color },
      { $inc: { 'variants.$.stock': item.quantity } },
    );
  }
}

export function revalidateProducts() {
  try {
    revalidateTag('products'); // le stock affiché doit refléter la vente
  } catch {
    /* appelé pendant un rendu : le cache expirera de lui-même */
  }
}

/**
 * Marque la commande comme payée. Idempotent : peut être appelé par le webhook
 * ET par la page de confirmation sans risque de double décrément du stock.
 */
export async function fulfillCheckoutSession(sessionOrId: Stripe.Checkout.Session | string) {
  const stripe = getStripe();
  const session =
    typeof sessionOrId === 'string'
      ? await stripe.checkout.sessions.retrieve(sessionOrId)
      : sessionOrId;

  if (session.payment_status !== 'paid') return null;
  await connectDB();

  type Shipping = { name?: string | null; address?: Stripe.Address | null } | null | undefined;
  const s = session as unknown as { shipping_details?: Shipping; collected_information?: { shipping_details?: Shipping } };
  const details = s.shipping_details ?? s.collected_information?.shipping_details ?? null;
  const address = details?.address;

  // Transition atomique en_attente -> payee : un seul appel peut la réussir.
  const update: Record<string, unknown> = { status: 'payee', paidAt: new Date() };
  if (session.customer_details?.email) update.email = session.customer_details.email;
  if (address?.line1) {
    update.shippingAddress = {
      name: details?.name ?? session.customer_details?.name ?? '',
      line1: address.line1 ?? '',
      line2: address.line2 ?? '',
      postalCode: address.postal_code ?? '',
      city: address.city ?? '',
      country: address.country ?? '',
    };
  }
  const order = await Order.findOneAndUpdate({ stripeSessionId: session.id, status: 'en_attente' }, { $set: update }, { new: true });

  if (!order) return Order.findOne({ stripeSessionId: session.id }).lean();

  // Le paiement est encaissé : on retire le stock (sans jamais passer sous zéro).
  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product, variants: trusted({ $elemMatch: { color: item.color, stock: { $gte: item.quantity } } }) },
      { $inc: { 'variants.$.stock': -item.quantity } },
    );
  }
  order.stockReserved = true;
  await order.save();
  revalidateProducts();

  // Seul l'appel qui a fait passer la commande à « payée » envoie l'e-mail : pas de doublon.
  await sendOrderConfirmationEmail(order);
  return order.toObject();
}
