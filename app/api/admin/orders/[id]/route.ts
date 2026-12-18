import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Order } from '@/lib/models/Order';
import { orderStatusSchema, firstError, objectId } from '@/lib/validation';
import { jsonError, readJson, requireAdmin, sameOrigin } from '@/lib/http';
import { releaseStock, revalidateProducts } from '@/lib/orders';
import { CARRIERS, allowedStatuses, trackingUrl, type OrderStatus } from '@/lib/catalog';
import { releaseCoupon } from '@/lib/coupons';
import { sendOrderCancelledEmail, sendOrderDeliveredEmail, sendOrderShippedEmail } from '@/lib/email';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const { error } = await requireAdmin();
  if (error) return error;
  if (!objectId.safeParse(params.id).success) return jsonError('Commande invalide.', 400);

  const parsed = orderStatusSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  const { status: next, carrier, trackingNumber } = parsed.data;

  await connectDB();
  const order = await Order.findById(params.id);
  if (!order) return jsonError('Commande introuvable.', 404);
  if (next === 'expediee') {
    if (!carrier) return jsonError('Choisissez le transporteur.', 400);
    if (carrier !== 'coursier' && !trackingNumber) return jsonError('Indiquez le numéro de suivi du colis.', 400);
  }
  if (order.status === next) {
    // Déjà expédiée : on permet seulement de corriger le transporteur ou le numéro de suivi.
    if (next === 'expediee') {
      order.carrier = carrier;
      order.trackingNumber = trackingNumber || undefined;
      await order.save();
    }
    return NextResponse.json({ ok: true, status: order.status });
  }

  const cod = order.paymentMethod === 'livraison';
  if (order.status === 'annulee') return jsonError('Une commande annulée ne peut plus changer de statut.', 409);
  if (!cod && order.status === 'en_attente' && next !== 'annulee') {
    return jsonError('Paiement en ligne non finalisé : seule l’annulation est possible (le paiement est confirmé par Stripe).', 409);
  }
  if (!allowedStatuses(order.status as OrderStatus, cod ? 'livraison' : 'carte').includes(next)) {
    return jsonError('Ce changement de statut n’est pas possible pour cette commande.', 409);
  }
  if (cod && next === 'payee') return jsonError('Une commande payée à la livraison passe à « Livrée » une fois l’argent encaissé.', 409);
  if (!cod && next === 'confirmee') return jsonError('Le statut « Confirmée » est réservé au paiement à la livraison.', 409);

  // Annulation : on remet en stock les articles qui avaient été retirés.
  if (next === 'annulee' && order.stockReserved) {
    await releaseStock(order.items);
    order.stockReserved = false;
    revalidateProducts();
  }
  // Annulation : le code promo redevient utilisable par le client.
  if (next === 'annulee' && order.couponReserved && order.promoCode) {
    await releaseCoupon(order.promoCode);
    order.couponReserved = false;
  }
  // Paiement à la livraison : l'argent est encaissé au moment de la livraison.
  if (cod && next === 'livree' && !order.paidAt) order.paidAt = new Date();

  if (next === 'expediee') {
    order.carrier = carrier;
    order.trackingNumber = trackingNumber || undefined;
    order.shippedAt = new Date();
  }
  if (next === 'livree') order.deliveredAt = new Date();

  const previous = order.status;
  order.status = next;
  await order.save();

  // E-mails au client (un échec d'envoi n'annule jamais le changement de statut).
  // Les commandes d'exemple du seed ont des adresses fictives : aucun e-mail n'est envoyé.
  if (order.isDemo) {
    // rien
  } else if (next === 'expediee') {
    await sendOrderShippedEmail(order, CARRIERS[carrier!].name, order.trackingNumber, trackingUrl(order.carrier, order.trackingNumber));
  } else if (next === 'livree') {
    await sendOrderDeliveredEmail(order);
  } else if (next === 'annulee' && previous !== 'en_attente') {
    // Une commande carte jamais payée (paiement abandonné) ne déclenche pas d'e-mail.
    await sendOrderCancelledEmail(order);
  }
  return NextResponse.json({ ok: true, status: order.status });
}
