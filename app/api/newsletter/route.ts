import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { NewsletterSubscriber } from '@/lib/models/Message';
import { newsletterSchema, firstError } from '@/lib/validation';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { jsonError, readJson, sameOrigin } from '@/lib/http';
import { sendNewsletterWelcomeEmail } from '@/lib/email';
import { getOrCreateWelcomeCoupon } from '@/lib/coupons';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  if (!rateLimit(`newsletter:${clientIp(request.headers)}`, 5, 10 * 60_000).ok) return jsonError('Trop de tentatives.', 429);
  const parsed = newsletterSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  try {
    await connectDB();
    const result = await NewsletterSubscriber.updateOne({ email: parsed.data.email }, { $setOnInsert: parsed.data }, { upsert: true });
    // E-mail de bienvenue seulement à la première inscription (pas de renvoi si l'adresse existe déjà).
    if (result.upsertedCount > 0) {
      // Un seul code de bienvenue par adresse : s'il existe déjà (compte créé avant), on renvoie le même s'il n'a pas servi.
      const { coupon } = await getOrCreateWelcomeCoupon(parsed.data.email, 'newsletter').catch(() => ({ coupon: null }));
      const usable = coupon && coupon.uses < coupon.maxUses && new Date(coupon.expiresAt).getTime() > Date.now();
      await sendNewsletterWelcomeEmail(parsed.data.email, parsed.data.locale, usable ? coupon : null);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[newsletter]', error);
    return jsonError('Inscription impossible pour le moment.', 500);
  }
}
