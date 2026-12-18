import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db';
import { Product, type ProductDoc } from '@/lib/models/Product';
import { objectId } from '@/lib/validation';
import { ProductForm, type ProductFormValues } from '@/components/admin/ProductForm';

export const metadata: Metadata = { title: 'Modifier un produit' };
export const dynamic = 'force-dynamic';

export default async function EditProductPage({ params }: { params: { id: string } }) {
  if (!objectId.safeParse(params.id).success) notFound();
  await connectDB();
  const p = await Product.findById(params.id).lean<ProductDoc>();
  if (!p) notFound();

  const initial: ProductFormValues = {
    slug: p.slug,
    name: { fr: p.name.fr, en: p.name.en, ar: p.name.ar },
    description: { fr: p.description.fr, en: p.description.en, ar: p.description.ar },
    care: { fr: p.care.fr, en: p.care.en, ar: p.care.ar },
    category: p.category as ProductFormValues['category'],
    leather: p.leather as ProductFormValues['leather'],
    price: p.price,
    variants: p.variants.map((v) => ({ color: v.color as ProductFormValues['variants'][number]['color'], stock: v.stock, images: [...v.images] })),
    dimensions: {
      width: p.dimensions?.width ?? undefined,
      height: p.dimensions?.height ?? undefined,
      depth: p.dimensions?.depth ?? undefined,
      weight: p.dimensions?.weight ?? undefined,
    },
    isNewArrival: !!p.isNewArrival,
  };

  return (
    <div>
      <h1 className="mb-8 font-display text-4xl md:text-5xl">Modifier « {p.name.fr} »</h1>
      <ProductForm initial={initial} id={String(p._id)} />
    </div>
  );
}
