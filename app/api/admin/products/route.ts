import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models/Product';
import { productSchema, firstError } from '@/lib/validation';
import { jsonError, readJson, requireAdmin, sameOrigin } from '@/lib/http';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError('Requête refusée.', 403);
  const { error } = await requireAdmin();
  if (error) return error;

  const parsed = productSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  const colors = parsed.data.variants.map((v) => v.color);
  if (new Set(colors).size !== colors.length) return jsonError('Chaque couleur ne doit apparaître qu’une fois.');

  try {
    await connectDB();
    if (await Product.exists({ slug: parsed.data.slug })) return jsonError('Ce slug est déjà utilisé par un autre produit.', 409);
    const product = await Product.create(parsed.data);
    revalidateTag('products');
    return NextResponse.json({ id: String(product._id) }, { status: 201 });
  } catch (e) {
    console.error('[admin/products]', e);
    return jsonError('Création impossible.', 500);
  }
}
