import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { trusted } from 'mongoose';
import { getServerSession } from 'next-auth';
import type Stripe from 'stripe';
import { connectDB } from '@/lib/db';
import { Product, type ProductDoc } from '@/lib/models/Product';
import { Order } from '@/lib/models/Order';
import { authOptions } from '@/lib/auth';
import { checkoutSchema, firstError } from '@/lib/validation';
import { computeTotals } from '@/lib/pricing';
import { checkCoupon, releaseCoupon, reserveCoupon } from '@/lib/coupons';
import { ensureCoupon, getStripe } from '@/lib/stripe';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { newOrderNumber, releaseStock, reserveStock, revalidateProducts } from '@/lib/orders';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { jsonError, readJson, sameOrigin } from '@/lib/http';
import { SITE_URL } from '@/lib/seo';
import { pick } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const limit = rateLimit(`checkout:${clientIp(request.headers)}`, 10, 60_000);
  if (!limit.ok) return jsonError('Trop de tentatives, patientez une minute.', 429);

  const parsed = checkoutSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  const { items, promoCode, locale, paymentMethod, customer, address } = parsed.data;
  const dict = getDictionary(locale);

  try {
    await connectDB();
    const ids = Array.from(new Set(items.map((i) => i.productId)));
    const products = await Product.find({ _id: trusted({ $in: ids }) }).lean<ProductDoc[]>();
    const byId = new Map(products.map((p) => [String(p._id), p]));

    // Le prix vient TOUJOURS de la base, jamais du navigateur.
    const lines = [];
    for (const item of items) {
      const product = byId.get(item.productId);
      if (!product) return jsonError('Un article de votre panier n’existe plus.', 409);
      const variant = product.variants.find((v) => v.color === item.color);
      if (!variant) return jsonError(`La couleur choisie pour « ${product.name.fr} » n’est plus disponible.`, 409);
      if (variant.stock < item.quantity) {
        return jsonError(`Stock insuffisant pour « ${product.name.fr} » (${variant.stock} disponible(s)).`, 409);
      }
      lines.push({ product, variant, quantity: item.quantity, price: product.price });
    }

    // Code promo : revérifié dans la base (existence, date, utilisations, adresse e-mail, montant minimum).
    let promo = null;
    if (promoCode) {
      const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
      const check = await checkCoupon(promoCode, { email: customer.email, subtotal });
      if (!check.ok) return jsonError('Le code promo n’est plus valable.', 409, { code: 'PROMO', reason: check.reason });
      promo = check.coupon;
    }
    const totals = computeTotals(lines, promo);
    const session = await getServerSession(authOptions);
    const orderItems = lines.map((l) => ({
      product: l.product._id,
      slug: l.product.slug,
      name: pick(l.product.name, locale),
      color: l.variant.color,
      image: l.variant.images[0],
      price: l.price,
      quantity: l.quantity,
    }));
    const base = {
      number: newOrderNumber(),
      user: session?.user?.id,
      email: customer.email,
      phone: customer.phone || undefined,
      locale,
      items: orderItems,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      total: totals.total,
      promoCode: totals.promoCode ?? undefined,
      paymentMethod,
      shippingAddress: { name: customer.fullName, phone: customer.phone, ...address },
    };

    // ───────── Paiement à la livraison ─────────
    if (paymentMethod === 'livraison') {
      // Le stock est réservé tout de suite (il sera remis si la commande est annulée).
      const reserved = await reserveStock(orderItems);
      if (!reserved) return jsonError('Un article vient d’être épuisé. Vérifiez votre panier.', 409);
      if (totals.promoCode && !(await reserveCoupon(totals.promoCode))) {
        await releaseStock(orderItems);
        return jsonError('Ce code promo vient d’être utilisé.', 409, { code: 'PROMO', reason: 'used' });
      }
      const accessToken = randomBytes(24).toString('base64url');
      const order = await Order.create({ ...base, status: 'confirmee', stockReserved: true, couponReserved: Boolean(totals.promoCode), accessToken });
      revalidateProducts();
      await sendOrderConfirmationEmail(order);
      return NextResponse.json({
        url: `${SITE_URL}/${locale}/commande/confirmation?commande=${encodeURIComponent(order.number)}&jeton=${accessToken}`,
      });
    }

    // ───────── Paiement en ligne (Stripe Checkout, mode test) ─────────
    const stripe = getStripe();
    // Le coupon est réservé dès maintenant ; il est rendu si le paiement est abandonné (webhook « expired »).
    if (totals.promoCode && !(await reserveCoupon(totals.promoCode))) {
      return jsonError('Ce code promo vient d’être utilisé.', 409, { code: 'PROMO', reason: 'used' });
    }
    const order = await Order.create({ ...base, status: 'en_attente', couponReserved: Boolean(totals.promoCode) });

    // Un coupon Stripe par pourcentage (MS-10, MS-15…), réutilisé pour tous les codes de même valeur.
    const discounts: Stripe.Checkout.SessionCreateParams.Discount[] = promo && totals.promoCode
      ? [{ coupon: await ensureCoupon(`MS-${promo.percent}`, promo.percent) }]
      : [];

    let checkout: Stripe.Checkout.Session;
    try {
      checkout = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: locale === 'ar' ? 'auto' : locale,
      customer_email: customer.email,
      client_reference_id: String(order._id),
      metadata: { orderId: String(order._id), orderNumber: order.number },
      line_items: lines.map((l) => ({
        quantity: l.quantity,
        price_data: {
          currency: 'eur',
          unit_amount: l.price,
          product_data: {
            name: `${pick(l.product.name, locale)} — ${dict.colors[l.variant.color as keyof typeof dict.colors] ?? l.variant.color}`,
            images: l.variant.images[0]?.startsWith('http') ? [l.variant.images[0]] : SITE_URL.startsWith('https') ? [`${SITE_URL}${l.variant.images[0]}`] : [],
          },
        },
      })),
      discounts,
      // L'adresse a déjà été saisie sur notre page : on ne la redemande pas.
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            display_name: totals.shipping === 0 ? dict.cart.free : 'Colissimo',
            fixed_amount: { amount: totals.shipping, currency: 'eur' },
            delivery_estimate: { minimum: { unit: 'business_day', value: 2 }, maximum: { unit: 'business_day', value: 4 } },
          },
        },
      ],
      success_url: `${SITE_URL}/${locale}/commande/confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/${locale}/commande?annule=1`,
      expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
      });
    } catch (stripeError) {
      // Stripe indisponible : la commande est annulée et le coupon rendu.
      order.status = 'annulee';
      await order.save();
      if (order.couponReserved) await releaseCoupon(order.promoCode!);
      throw stripeError;
    }

    order.stripeSessionId = checkout.id;
    await order.save();

    return NextResponse.json({ url: checkout.url });
  } catch (error) {
    console.error('[checkout]', error);
    return jsonError('La commande n’a pas pu être enregistrée. Réessayez dans un instant.', 500);
  }
}
