import type { Metadata } from 'next';
import { ProductForm, emptyProduct } from '@/components/admin/ProductForm';

export const metadata: Metadata = { title: 'Nouveau produit' };

export default function NewProductPage() {
  return (
    <div>
      <h1 className="mb-8 font-display text-4xl md:text-5xl">Nouveau produit</h1>
      <ProductForm initial={emptyProduct} />
    </div>
  );
}
