import { NextResponse } from 'next/server';
import { createHash, randomBytes } from 'node:crypto';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models/User';
import { PasswordReset } from '@/lib/models/PasswordReset';
import { forgotPasswordSchema, firstError } from '@/lib/validation';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { jsonError, readJson, sameOrigin } from '@/lib/http';
import { EMAIL_SITE_URL, sendPasswordResetEmail } from '@/lib/email';

const ONE_HOUR = 60 * 60 * 1000;

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  if (!rateLimit(`forgot:${clientIp(request.headers)}`, 5, 15 * 60_000).ok) {
    return jsonError('Trop de demandes. Réessayez dans quelques minutes.', 429, { code: 'TOO_MANY' });
  }
  const parsed = forgotPasswordSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  const { email, locale = 'fr' } = parsed.data;
  // Durée de réponse identique que le compte existe ou non (sinon le temps d'envoi de l'e-mail le trahirait).
  const started = Date.now();
  const answer = async (res: Response) => {
    const wait = 1500 + Math.floor(Math.random() * 300) - (Date.now() - started);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    return res;
  };

  try {
    // 3 e-mails par adresse et par heure au maximum, pour éviter d'inonder une boîte.
    if (rateLimit(`forgot-mail:${email}`, 3, ONE_HOUR).ok) {
      await connectDB();
      const user = await User.findOne({ email }).select('_id').lean();
      if (user) {
        const token = randomBytes(32).toString('base64url');
        await PasswordReset.deleteMany({ user: user._id });
        await PasswordReset.create({
          user: user._id,
          tokenHash: createHash('sha256').update(token).digest('hex'),
          expiresAt: new Date(Date.now() + ONE_HOUR),
        });
        await sendPasswordResetEmail(email, `${EMAIL_SITE_URL}/${locale}/reinitialiser?jeton=${token}`, locale);
      }
    }
    // Même réponse que le compte existe ou non : on ne révèle pas quelles adresses sont inscrites.
    return answer(NextResponse.json({ ok: true }));
  } catch (error) {
    console.error('[forgot]', error);
    return answer(jsonError('Une erreur est survenue. Réessayez.', 500));
  }
}
