import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models/User';
import { addressSchema, firstError, objectId } from '@/lib/validation';
import { jsonError, readJson, requireUser, sameOrigin } from '@/lib/http';
import { serializeAddresses } from '@/lib/addresses';

type Ctx = { params: { id: string } };

async function loadOwnAddress(ctx: Ctx) {
  const { session, error } = await requireUser();
  if (error) return { error } as const;
  if (!objectId.safeParse(ctx.params.id).success) return { error: jsonError('Adresse invalide.', 400) } as const;
  await connectDB();
  // On ne cherche l'adresse QUE dans le compte de l'utilisateur connecté.
  const user = await User.findById(session.user.id);
  const address = user?.addresses.id(ctx.params.id);
  if (!user || !address) return { error: jsonError('Adresse introuvable.', 404) } as const;
  return { user, address, error: null } as const;
}

export async function PUT(request: Request, ctx: Ctx) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const parsed = addressSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  const found = await loadOwnAddress(ctx);
  if (found.error) return found.error;
  const { user, address } = found;
  if (parsed.data.isDefault) user.addresses.forEach((a) => (a.isDefault = false));
  address.set(parsed.data);
  await user.save();
  return NextResponse.json({ addresses: serializeAddresses(user.toObject().addresses) });
}

export async function DELETE(request: Request, ctx: Ctx) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const found = await loadOwnAddress(ctx);
  if (found.error) return found.error;
  const { user, address } = found;
  address.deleteOne();
  await user.save();
  return NextResponse.json({ addresses: serializeAddresses(user.toObject().addresses) });
}
