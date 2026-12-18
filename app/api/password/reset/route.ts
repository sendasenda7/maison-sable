import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { trusted } from 'mongoose';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models/User';
import { PasswordReset } from '@/lib/models/PasswordReset';
import { resetPasswordSchema, firstError } from '@/lib/validation';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { jsonError, readJson, sameOrigin } from '@/lib/http';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  if (!rateLimit(`reset:${clientIp(request.headers)}`, 10, 15 * 60_000).ok) {
    return jsonError('Trop de tentatives. Réessayez dans quelques minutes.', 429, { code: 'TOO_MANY' });
  }
  const parsed = resetPasswordSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  const { token, password } = parsed.data;

  try {
    await connectDB();
    // Le lien ne sert qu'une fois : la demande est supprimée au moment où on la lit.
    const reset = await PasswordReset.findOneAndDelete({
      tokenHash: createHash('sha256').update(token).digest('hex'),
      expiresAt: trusted({ $gt: new Date() }),
    }).lean();
    if (!reset) return jsonError('Ce lien est invalide ou a expiré. Faites une nouvelle demande.', 400, { code: 'INVALID' });

    const passwordHash = await bcrypt.hash(password, 12);
    await User.updateOne({ _id: reset.user }, { $set: { passwordHash } });
    await PasswordReset.deleteMany({ user: reset.user });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[reset]', error);
    return jsonError('Une erreur est survenue. Réessayez.', 500);
  }
}
