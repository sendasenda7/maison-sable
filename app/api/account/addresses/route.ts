import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models/User';
import { addressSchema, firstError } from '@/lib/validation';
import { jsonError, readJson, requireUser, sameOrigin } from '@/lib/http';
import { serializeAddresses } from '@/lib/addresses';

export async function GET() {
  const { session, error } = await requireUser();
  if (error) return error;
  await connectDB();
  const user = await User.findById(session.user.id).lean();
  return NextResponse.json({ addresses: serializeAddresses(user?.addresses ?? []) });
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const { session, error } = await requireUser();
  if (error) return error;

  const parsed = addressSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));

  await connectDB();
  const user = await User.findById(session.user.id);
  if (!user) return jsonError('Compte introuvable.', 404);
  if (user.addresses.length >= 10) return jsonError('10 adresses maximum.', 400);
  if (parsed.data.isDefault) user.addresses.forEach((a) => (a.isDefault = false));
  user.addresses.push(parsed.data);
  await user.save();
  return NextResponse.json({ addresses: serializeAddresses(user.toObject().addresses) }, { status: 201 });
}
