'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useI18n } from '../providers/I18nProvider';
import { useCart } from '../providers/CartProvider';
import { ProductGallery } from './ProductGallery';
import { formatPrice, t } from '@/lib/i18n/format';
import { COLORS, LOW_STOCK_THRESHOLD } from '@/lib/catalog';
import type { ProductDetail } from '@/lib/products';
import { IconCheck, IconMinus, IconPlus } from '../ui/icons';
import { WishlistButton } from './WishlistButton';
import { Stars } from './Stars';

export function ProductView({ product, rating }: { product: ProductDetail; rating?: { average: number; count: number } }) {
  const { locale, dict } = useI18n();
  const { add } = useCart();
  const [colorIndex, setColorIndex] = useState(() => Math.max(0, product.variants.findIndex((v) => v.stock > 0)));
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<'description' | 'dimensions' | 'care'>('description');
  const [added, setAdded] = useState(false);
  const variant = product.variants[colorIndex];
  const images = useMemo(() => (variant.images.length ? variant.images : product.variants.flatMap((v) => v.images)), [variant, product.variants]);
  const maxQty = Math.min(10, variant.stock);

  function addToCart() {
    add(
      { productId: product.id, slug: product.slug, name: product.name, color: variant.color, price: product.price, image: images[0], maxStock: variant.stock },
      quantity,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  }

  const dims = product.dimensions;
  const tabs = [
    { id: 'description' as const, label: dict.product.tabs.description },
    { id: 'dimensions' as const, label: dict.product.tabs.dimensions },
    { id: 'care' as const, label: dict.product.tabs.care },
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-7">
        <ProductGallery images={images} name={product.name} />
      </div>

      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <p className="surtitre">
            {dict.categories[product.category]} · {dict.leathers[product.leather]}
          </p>
          <h1 className="mt-3 font-display text-5xl leading-[1.05] md:text-6xl">{product.name}</h1>
          <p className="mt-4 text-2xl tabular-nums">{formatPrice(product.price, locale)}</p>
          {rating && rating.count > 0 && (
            <a href="#avis" className="mt-2 inline-flex items-center gap-2 text-sm hover:text-cognac-dark">
              <Stars value={rating.average} label={t(dict.reviews.average, { avg: String(rating.average) })} />
              <span className="underline underline-offset-4">{t(dict.reviews.count, { n: rating.count })}</span>
            </a>
          )}

          <fieldset className="mt-8">
            <legend className="mb-3 text-sm">
              {dict.product.color} : <span className="font-medium">{dict.colors[variant.color]}</span>
            </legend>
            <div className="flex flex-wrap gap-3">
              {product.variants.map((v, i) => (
                <label key={v.color} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="couleur"
                    className="peer sr-only"
                    checked={i === colorIndex}
                    onChange={() => {
                      setColorIndex(i);
                      setQuantity(1);
                    }}
                  />
                  <span
                    className="block h-11 w-11 rounded-full border border-expresso/20 transition peer-checked:ring-2 peer-checked:ring-cognac peer-checked:ring-offset-2 peer-checked:ring-offset-sable peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-cognac"
                    style={{ background: COLORS[v.color] }}
                  />
                  {v.stock === 0 && <span className="absolute inset-0 m-auto block h-px w-12 -rotate-45 bg-creme" aria-hidden="true" />}
                  <span className="sr-only">
                    {dict.colors[v.color]}
                    {v.stock === 0 ? ` — ${dict.product.outOfStock}` : ''}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <p className={`mt-5 flex items-center gap-2 text-sm ${variant.stock === 0 ? 'text-[#9B2C1F]' : variant.stock <= LOW_STOCK_THRESHOLD ? 'text-cognac-dark' : 'text-olive-dark'}`} aria-live="polite">
            <span className={`h-2 w-2 rounded-full ${variant.stock === 0 ? 'bg-[#9B2C1F]' : variant.stock <= LOW_STOCK_THRESHOLD ? 'bg-cognac' : 'bg-olive'}`} aria-hidden="true" />
            {variant.stock === 0 ? dict.product.outOfStock : variant.stock <= LOW_STOCK_THRESHOLD ? t(dict.product.lowStock, { n: variant.stock }) : dict.product.inStock}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <div className="flex items-center rounded-lg border border-ligne bg-creme" role="group" aria-label={dict.product.quantity}>
              <button type="button" className="flex h-12 w-12 items-center justify-center disabled:opacity-40" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label={dict.cart.decrease}>
                <IconMinus />
              </button>
              <span className="w-8 text-center tabular-nums" aria-live="polite">
                {quantity}
              </span>
              <button type="button" className="flex h-12 w-12 items-center justify-center disabled:opacity-40" onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))} disabled={quantity >= maxQty} aria-label={dict.cart.increase}>
                <IconPlus />
              </button>
            </div>
            <WishlistButton slug={product.slug} name={product.name} variant="inline" />
            <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={addToCart} disabled={variant.stock === 0} className="btn-primaire relative min-w-[200px] flex-1 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={added ? 'ok' : 'add'} className="flex items-center gap-2" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.2 }}>
                  {added ? (
                    <>
                      <IconCheck /> {dict.product.added}
                    </>
                  ) : variant.stock === 0 ? (
                    dict.product.outOfStock
                  ) : (
                    dict.product.addToCart
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>

          <ul className="mt-6 space-y-2 text-sm">
            {dict.product.perks.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <IconCheck className="h-4 w-4 text-cognac-dark" /> {p}
              </li>
            ))}
          </ul>

          <div className="mt-10">
            <div role="tablist" aria-label={product.name} className="flex gap-4 overflow-x-auto border-b border-ligne [scrollbar-width:none] sm:gap-6">
              {tabs.map((tb) => (
                <button
                  key={tb.id}
                  id={`onglet-${tb.id}`}
                  role="tab"
                  type="button"
                  aria-selected={tab === tb.id}
                  aria-controls={`panneau-${tb.id}`}
                  tabIndex={tab === tb.id ? 0 : -1}
                  onClick={() => setTab(tb.id)}
                  onKeyDown={(e) => {
                    const i = tabs.findIndex((x) => x.id === tab);
                    const forward = locale === 'ar' ? 'ArrowLeft' : 'ArrowRight';
                    const back = locale === 'ar' ? 'ArrowRight' : 'ArrowLeft';
                    if (e.key === forward) setTab(tabs[(i + 1) % tabs.length].id);
                    if (e.key === back) setTab(tabs[(i - 1 + tabs.length) % tabs.length].id);
                  }}
                  className={`relative min-h-[48px] shrink-0 whitespace-nowrap text-sm uppercase tracking-[0.12em] rtl:tracking-normal ${tab === tb.id ? 'text-expresso' : 'text-olive-dark hover:text-expresso'}`}
                >
                  {tb.label}
                  {tab === tb.id && <motion.span layoutId="onglet-actif" className="absolute inset-x-0 -bottom-px h-0.5 bg-cognac" />}
                </button>
              ))}
            </div>
            <div id={`panneau-${tab}`} role="tabpanel" aria-labelledby={`onglet-${tab}`} tabIndex={0} className="py-6 leading-relaxed">
              {tab === 'description' && <p className="whitespace-pre-line">{product.description}</p>}
              {tab === 'care' && <p className="whitespace-pre-line">{product.care}</p>}
              {tab === 'dimensions' && (
                <dl className="grid grid-cols-2 gap-4">
                  {dims.width ? <Dim label={dict.product.width} value={`${dims.width} cm`} /> : null}
                  {dims.height ? <Dim label={dict.product.height} value={`${dims.height} cm`} /> : null}
                  {dims.depth ? <Dim label={dict.product.depth} value={`${dims.depth} cm`} /> : null}
                  {dims.weight ? <Dim label={dict.product.weight} value={`${dims.weight} g`} /> : null}
                </dl>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Dim({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ligne bg-creme p-4">
      <dt className="text-xs uppercase tracking-wider text-olive-dark">{label}</dt>
      <dd className="mt-1 font-display text-2xl" dir="ltr">
        {value}
      </dd>
    </div>
  );
}
