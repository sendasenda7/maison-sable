'use client';

import Image from 'next/image';
import Link from 'next/link';
import { TiltCard } from '../motion/TiltCard';
import { WishlistButton } from './WishlistButton';
import { useI18n } from '../providers/I18nProvider';
import { formatPrice, t } from '@/lib/i18n/format';
import { COLORS, LOW_STOCK_THRESHOLD } from '@/lib/catalog';
import type { ProductCardData } from '@/lib/products';

export function ProductCard({ product, priority = false, sizes }: { product: ProductCardData; priority?: boolean; sizes?: string }) {
  const { locale, dict } = useI18n();
  const first = product.variants[0];
  const images = product.variants.flatMap((v) => v.images);
  const main = first?.images[0] ?? images[0];
  const second = images.find((src) => src !== main);
  const stock = product.variants.reduce((s, v) => s + v.stock, 0);

  return (
    <TiltCard className="h-full">
      <Link href={`/${locale}/produit/${product.slug}`} className="group block h-full rounded-card focus-visible:outline-offset-4">
        <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-ligne shadow-doux transition-shadow duration-300 group-hover:shadow-flottant" style={{ transform: 'translateZ(0)' }}>
          {main && (
            <Image
              src={main}
              alt={product.name}
              fill
              priority={priority}
              sizes={sizes ?? '(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 90vw'}
              className="object-cover transition duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
            />
          )}
          {second && (
            <Image
              src={second}
              alt=""
              aria-hidden="true"
              fill
              sizes={sizes ?? '(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 90vw'}
              className="object-cover opacity-0 transition duration-500 ease-out group-hover:scale-[1.04] group-hover:opacity-100 motion-reduce:transition-none"
            />
          )}
          <div className="absolute end-3 top-3" style={{ transform: 'translateZ(40px)' }}>
            <WishlistButton slug={product.slug} name={product.name} />
          </div>
          <div className="absolute start-3 top-3 flex flex-col items-start gap-2" style={{ transform: 'translateZ(40px)' }}>
            {product.isNewArrival && (
              <span className="rounded-full bg-olive px-3 py-1 text-[11px] uppercase tracking-wider text-creme">{dict.product.newBadge}</span>
            )}
            {stock === 0 && <span className="rounded-full bg-expresso px-3 py-1 text-[11px] uppercase tracking-wider text-creme">{dict.product.outOfStock}</span>}
          </div>
        </div>
        <div className="flex items-start justify-between gap-3 pt-4" style={{ transform: 'translateZ(20px)' }}>
          <div className="min-w-0">
            <h3 className="font-display text-xl leading-tight">{product.name}</h3>
            <p className="mt-1 text-sm text-olive-dark">{dict.categories[product.category]}</p>
          </div>
          <div className="shrink-0 text-end">
            <p className="text-sm font-medium tabular-nums">{formatPrice(product.price, locale)}</p>
            <ul className="mt-2 flex justify-end gap-1.5" aria-label={dict.product.color}>
              {product.variants.map((v) => (
                <li key={v.color} title={dict.colors[v.color]}>
                  <span className="block h-3.5 w-3.5 rounded-full border border-expresso/20" style={{ background: COLORS[v.color] }} />
                  <span className="sr-only">{dict.colors[v.color]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {stock > 0 && stock <= LOW_STOCK_THRESHOLD && <p className="mt-1 text-xs text-cognac-dark">{t(dict.product.lowStock, { n: stock })}</p>}
      </Link>
    </TiltCard>
  );
}
