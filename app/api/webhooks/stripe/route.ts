import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { fulfillCheckoutSession } from '@/lib/orders';
import { connectDB } from '@/lib/db';
import { Order } from '@/lib/models/Order';
import { releaseCoupon } from '@/lib/coupons';

/**
 * Webhook Stripe : seule source de vérité pour marquer une commande « payée ».
 * La signature est vérifiée avec STRIPE_WEBHOOK_SECRET : un faux appel est rejeté.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get('stripe-signature');
  if (!secret || !signature) return NextResponse.json({ error: 'Signature manquante.' }, { status: 400 });

  let event: Stripe.Event;
  try {
    const body = await request.text(); // corps brut indispensable pour vérifier la signature
    event = getStripe().webhooks.constructEvent(body, signature, secret);
  } catch (error) {
    console.error('[webhook] signature invalide', error);
    return NextResponse.json({ error: 'Signature invalide.' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        await fulfillCheckoutSession(event.data.object as Stripe.Checkout.Session);
        break;
      case 'checkout.session.expired':
      {
        await connectDB();
        // Transition atomique : un seul appel annule la commande et rend le coupon.
        const order = await Order.findOneAndUpdate(
          { stripeSessionId: (event.data.object as Stripe.Checkout.Session).id, status: 'en_attente' },
          { $set: { status: 'annulee', couponReserved: false } },
        ).lean();
        if (order?.couponReserved && order.promoCode) await releaseCoupon(order.promoCode);
        break;
      }
    }
  } catch (error) {
    console.error('[webhook] traitement', error);
    return NextResponse.json({ error: 'Erreur de traitement.' }, { status: 500 }); // Stripe réessaiera
  }

  return NextResponse.json({ received: true });
}
