'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { ProductCard } from '../product/ProductCard';
import { useI18n } from '../providers/I18nProvider';
import { IconArrow, IconArrowLeft } from '../ui/icons';
import type { ProductCardData } from '@/lib/products';

/** Carrousel des nouveautés : défilement natif (tactile), flèches pour la souris et le clavier. */
export function NewArrivals({ products }: { products: ProductCardData[] }) {
  const { locale, dict } = useI18n();
  const track = useRef<HTMLUListElement>(null);
  const rtl = locale === 'ar';

  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector('li');
    const step = (card?.clientWidth ?? 300) + 24;
    el.scrollBy({ left: direction * step * (rtl ? -1 : 1), behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="titre-nouveautes" className="border-t border-ligne bg-creme py-20 md:py-28">
      <div className="conteneur mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="surtitre">{dict.home.newKicker}</p>
          <h2 id="titre-nouveautes" className="mt-3 font-display text-5xl md:text-7xl">
            {dict.home.newTitle}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <Link href={`/${locale}/collection?tri=nouveautes`} className="lien me-3 text-sm uppercase tracking-[0.12em]">
            {dict.home.seeAll}
          </Link>
          <button type="button" onClick={() => scroll(-1)} className="flex h-12 w-12 items-center justify-center rounded-full border border-expresso hover:bg-expresso hover:text-creme" aria-label={dict.home.prev}>
            <IconArrowLeft />
          </button>
          <button type="button" onClick={() => scroll(1)} className="flex h-12 w-12 items-center justify-center rounded-full bg-expresso text-creme hover:bg-black" aria-label={dict.home.next}>
            <IconArrow />
          </button>
        </div>
      </div>
      <ul
        ref={track}
        className="conteneur flex scroll-px-5 snap-x snap-mandatory md:scroll-px-10 gap-6 overflow-x-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label={dict.home.newTitle}
      >
        {products.map((p) => (
          <li key={p.id} className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[30%] xl:w-[23%]">
            <ProductCard product={p} sizes="(min-width: 1280px) 23vw, (min-width: 1024px) 30vw, (min-width: 640px) 44vw, 78vw" />
          </li>
        ))}
      </ul>
    </section>
  );
}
