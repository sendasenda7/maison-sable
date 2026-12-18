'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useI18n } from '../providers/I18nProvider';
import { t } from '@/lib/i18n/format';
import { IconClose, IconZoom } from '../ui/icons';

/** Galerie : vignettes, zoom à la loupe au survol, agrandissement plein écran. */
export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const { dict } = useI18n();
  const [index, setIndex] = useState(0);
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setIndex(0), [images]);
  useEffect(() => {
    if (!fullscreen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [fullscreen, images.length]);

  const current = images[index] ?? images[0];

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      <ul className="flex gap-3 md:flex-col" aria-label={name}>
        {images.map((src, i) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-current={i === index}
              aria-label={t(dict.product.imageOf, { n: i + 1, total: images.length })}
              className={`relative block h-20 w-16 overflow-hidden rounded-lg transition md:h-24 md:w-20 ${i === index ? 'ring-2 ring-cognac ring-offset-2 ring-offset-sable' : 'opacity-70 hover:opacity-100'}`}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>

      <div className="relative flex-1">
        <div
          className="relative aspect-[5/4] cursor-zoom-in overflow-hidden rounded-card bg-ligne shadow-doux"
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return;
            const r = e.currentTarget.getBoundingClientRect();
            setLens({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onPointerLeave={() => setLens(null)}
          onClick={() => setFullscreen(true)}
        >
          <AnimatePresence mode="wait">
            <motion.div key={current} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <Image
                src={current}
                alt={`${name} — ${t(dict.product.imageOf, { n: index + 1, total: images.length })}`}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover transition-transform duration-200 ease-out"
                style={lens ? { transform: 'scale(1.9)', transformOrigin: `${lens.x}% ${lens.y}%` } : undefined}
              />
            </motion.div>
          </AnimatePresence>
        </div>
        <button type="button" onClick={() => setFullscreen(true)} className="absolute bottom-4 end-4 flex h-11 w-11 items-center justify-center rounded-full bg-creme/90 shadow-doux hover:bg-creme" aria-label={dict.product.zoom}>
          <IconZoom />
        </button>
      </div>

      <AnimatePresence>
        {fullscreen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={name}
            className="fixed inset-0 z-50 flex items-center justify-center bg-expresso/95 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFullscreen(false)}
          >
            <button ref={closeRef} type="button" className="absolute end-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-creme text-expresso" aria-label={dict.product.closeZoom}>
              <IconClose />
            </button>
            <div className="relative h-[85vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              <Image src={current} alt={name} fill sizes="100vw" className="object-contain" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
