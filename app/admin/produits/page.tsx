import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { connectDB } from '@/lib/db';
import { Product, type ProductDoc } from '@/lib/models/Product';
import { formatPrice } from '@/lib/i18n/format';
import fr from '@/lib/i18n/dictionaries/fr';
import { COLORS, LOW_STOCK_THRESHOLD } from '@/lib/catalog';
import { DeleteProductButton } from '@/components/admin/DeleteProductButton';

export const metadata: Metadata = { title: 'Produits' };
export const dynamic = 'force-dynamic';

export default async function AdminProducts() {
  await connectDB();
  const products = await Product.find().sort({ category: 1, createdAt: -1 }).lean<ProductDoc[]>();

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl md:text-5xl">Produits</h1>
          <p className="mt-2 text-olive-dark">{products.length} produit(s) au catalogue.</p>
        </div>
        <Link href="/admin/produits/nouveau" className="btn-primaire">
          Ajouter un produit
        </Link>
      </header>

      <div className="overflow-x-auto rounded-card border border-ligne bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <caption className="sr-only">Liste des produits</caption>
          <thead className="bg-sable/60 text-start text-olive-dark">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-normal">Produit</th>
              <th scope="col" className="px-4 py-3 text-start font-normal">Catégorie</th>
              <th scope="col" className="px-4 py-3 text-end font-normal">Prix</th>
              <th scope="col" className="px-4 py-3 text-start font-normal">Stock par couleur</th>
              <th scope="col" className="px-4 py-3 text-end font-normal">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={String(p._id)} className="border-t border-ligne">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-md bg-ligne">
                      {p.variants[0]?.images[0] && <Image src={p.variants[0].images[0]} alt="" fill sizes="48px" className="object-cover" />}
                    </div>
                    <div>
                      <p className="font-medium">{p.name.fr}</p>
                      <p className="text-xs text-olive-dark">/{p.slug}{p.isNewArrival ? ' · Nouveauté' : ''}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">{fr.categories[p.category as keyof typeof fr.categories]}</td>
                <td className="px-4 py-3 text-end tabular-nums">{formatPrice(p.price)}</td>
                <td className="px-4 py-3">
                  <ul className="flex flex-wrap gap-2">
                    {p.variants.map((v) => (
                      <li key={v.color} className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 ${v.stock <= LOW_STOCK_THRESHOLD ? 'bg-cognac/15 font-medium' : 'bg-sable'}`}>
                        <span className="h-3 w-3 rounded-full" style={{ background: COLORS[v.color as keyof typeof COLORS] }} aria-hidden="true" />
                        {fr.colors[v.color as keyof typeof fr.colors]} : {v.stock}
                      </li>
                    ))}
                  </ul>
                </td>
                <td className="px-4 py-3 text-end">
                  <div className="flex justify-end gap-3">
                    <Link href={`/admin/produits/${p._id}`} className="lien min-h-[44px] content-center">
                      Modifier
                    </Link>
                    <DeleteProductButton id={String(p._id)} name={p.name.fr} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
