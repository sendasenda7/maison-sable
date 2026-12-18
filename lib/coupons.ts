import 'server-only';
import { randomInt } from 'node:crypto';
import { trusted } from 'mongoose';
import { connectDB } from './db';
import { Coupon, type CouponDoc } from './models/Coupon';
import { isCodeShape, normalizeCode, type AppliedPromo } from './pricing';

export const WELCOME_PERCENT = 10;
export const WELCOME_DAYS = 30;

export type CouponError = 'unknown' | 'expired' | 'used' | 'email' | 'min';
export type CouponCheck = { ok: true; coupon: CouponDoc } | { ok: false; reason: CouponError; minSubtotal?: number };

// Sans 0/O ni 1/I/L, pour éviter les erreurs de recopie.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function generateCode(prefix = 'MS') {
  return `${prefix}-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')}`;
}

export const toApplied = (c: CouponDoc): AppliedPromo => ({
  code: c.code,
  percent: c.percent,
  minSubtotal: c.minSubtotal,
  expiresAt: new Date(c.expiresAt).toISOString(),
});

/** Vérifie un code sans le consommer. L'e-mail et le sous-total sont contrôlés s'ils sont fournis. */
export async function checkCoupon(rawCode: string, opts: { email?: string | null; subtotal?: number } = {}): Promise<CouponCheck> {
  const code = normalizeCode(rawCode);
  if (!isCodeShape(code)) return { ok: false, reason: 'unknown' };
  await connectDB();
  const coupon = await Coupon.findOne({ code, active: true }).lean<CouponDoc>();
  if (!coupon) return { ok: false, reason: 'unknown' };
  if (new Date(coupon.expiresAt).getTime() <= Date.now()) return { ok: false, reason: 'expired' };
  if (coupon.uses >= coupon.maxUses) return { ok: false, reason: 'used' };
  if (coupon.email && opts.email && coupon.email !== opts.email.trim().toLowerCase()) return { ok: false, reason: 'email' };
  if (opts.subtotal !== undefined && opts.subtotal < coupon.minSubtotal) return { ok: false, reason: 'min', minSubtotal: coupon.minSubtotal };
  return { ok: true, coupon };
}

/** Consomme une utilisation de façon atomique (deux commandes simultanées ne peuvent pas utiliser le même code). */
export async function reserveCoupon(code: string): Promise<boolean> {
  await connectDB();
  const res = await Coupon.updateOne(
    { code, active: true, expiresAt: trusted({ $gt: new Date() }), $expr: trusted({ $lt: ['$uses', '$maxUses'] }) },
    { $inc: { uses: 1 } },
  );
  return res.modifiedCount === 1;
}

/** Rend l'utilisation si la commande est annulée ou le paiement abandonné. */
export async function releaseCoupon(code: string) {
  await connectDB();
  await Coupon.updateOne({ code, uses: trusted({ $gt: 0 }) }, { $inc: { uses: -1 } });
}

/**
 * Code de bienvenue (-10 %, 30 jours, une utilisation, réservé à cette adresse).
 * Une seule fois par adresse : inscription au compte et à la newsletter ne donnent pas deux codes.
 */
export async function getOrCreateWelcomeCoupon(email: string, kind: 'bienvenue' | 'newsletter'): Promise<{ coupon: CouponDoc; created: boolean }> {
  await connectDB();
  const address = email.trim().toLowerCase();
  const existing = await Coupon.findOne({ email: address, kind: trusted({ $in: ['bienvenue', 'newsletter'] }) }).lean<CouponDoc>();
  if (existing) return { coupon: existing, created: false };
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const coupon = await Coupon.create({
        code: generateCode('BIENVENUE'),
        percent: WELCOME_PERCENT,
        expiresAt: new Date(Date.now() + WELCOME_DAYS * 86400_000),
        maxUses: 1,
        email: address,
        kind,
      });
      return { coupon: coupon.toObject() as CouponDoc, created: true };
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error; // collision de code (rarissime) : on réessaie
    }
  }
  throw new Error('Impossible de générer un code unique.');
}
