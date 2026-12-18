import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { ContactMessage } from '@/lib/models/Message';
import { contactSchema, firstError } from '@/lib/validation';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { jsonError, readJson, sameOrigin } from '@/lib/http';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  if (!rateLimit(`contact:${clientIp(request.headers)}`, 3, 10 * 60_000).ok) return jsonError('Trop de messages, réessayez plus tard.', 429);
  const parsed = contactSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  const { website: _piege, ...message } = parsed.data;
  try {
    await connectDB();
    await ContactMessage.create(message);
    console.log(`[contact] message reçu de ${message.email} : ${message.subject}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[contact]', error);
    return jsonError('Le message n’a pas pu être envoyé.', 500);
  }
}
