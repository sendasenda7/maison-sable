import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models/User';
import { registerSchema, firstError } from '@/lib/validation';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { jsonError, readJson, sameOrigin } from '@/lib/http';
import { sendWelcomeEmail } from '@/lib/email';
import { getOrCreateWelcomeCoupon } from '@/lib/coupons';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const limit = rateLimit(`register:${clientIp(request.headers)}`, 5, 60 * 60 * 1000);
  if (!limit.ok) return jsonError('Trop de créations de compte. Réessayez plus tard.', 429, { code: 'TOO_MANY' });

  const parsed = registerSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  const { name, email, password, locale } = parsed.data;

  try {
    await connectDB();
    if (await User.exists({ email })) return jsonError('Un compte existe déjà avec cet e-mail.', 409, { code: 'EXISTS' });
    const passwordHash = await bcrypt.hash(password, 12);
    // Le rôle est forcé à « client » : impossible de s'inscrire comme admin.
    await User.create({ name, email, passwordHash, role: 'client' });
    // Code de bienvenue unique (-10 %, 30 jours, réservé à cette adresse), envoyé avec l'e-mail de bienvenue.
    const { coupon } = await getOrCreateWelcomeCoupon(email, 'bienvenue').catch(() => ({ coupon: null }));
    await sendWelcomeEmail(email, name, locale, coupon && coupon.uses < coupon.maxUses ? coupon : null);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error('[register]', error);
    return jsonError('Le compte n’a pas pu être créé. Réessayez.', 500);
  }
}
