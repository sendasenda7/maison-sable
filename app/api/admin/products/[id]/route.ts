import { trusted } from 'mongoose';
import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models/Product';
import { productSchema, firstError, objectId } from '@/lib/validation';
import { jsonError, readJson, requireAdmin, sameOrigin } from '@/lib/http';

type Ctx = { params: { id: string } };

export async function PUT(request: Request, { params }: Ctx) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const { error } = await requireAdmin();
  if (error) return error;
  if (!objectId.safeParse(params.id).success) return jsonError('Produit invalide.', 400);

  const parsed = productSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  const colors = parsed.data.variants.map((v) => v.color);
  if (new Set(colors).size !== colors.length) return jsonError('Chaque couleur ne doit apparaître qu’une fois.');

  try {
    await connectDB();
    const clash = await Product.exists({ slug: parsed.data.slug, _id: trusted({ $ne: params.id }) });
    if (clash) return jsonError('Ce slug est déjà utilisé par un autre produit.', 409);
    const updated = await Product.findByIdAndUpdate(params.id, parsed.data, { new: true, runValidators: true });
    if (!updated) return jsonError('Produit introuvable.', 404);
    revalidateTag('products');
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('[admin/products/:id]', e);
    return jsonError('Modification impossible.', 500);
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const { error } = await requireAdmin();
  if (error) return error;
  if (!objectId.safeParse(params.id).success) return jsonError('Produit invalide.', 400);
  await connectDB();
  const deleted = await Product.findByIdAndDelete(params.id);
  if (!deleted) return jsonError('Produit introuvable.', 404);
  revalidateTag('products');
  return NextResponse.json({ ok: true });
}
