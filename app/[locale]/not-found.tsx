'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useI18n } from '@/components/providers/I18nProvider';

export default function NotFound() {
  const { locale, dict } = useI18n();
  return (
    <div className="conteneur grid min-h-[70vh] items-center gap-12 py-16 md:grid-cols-2">
      <div>
        <p className="font-display text-[140px] leading-none text-cognac-dark md:text-[200px]">404</p>
        <h1 className="mt-2 font-display text-4xl md:text-5xl">{dict.notFound.title}</h1>
        <p className="mt-5 max-w-md text-lg">{dict.notFound.text}</p>
        <Link href={`/${locale}`} className="btn-sombre mt-10">
          {dict.notFound.cta}
        </Link>
      </div>
      <motion.div
        className="relative h-[420px] overflow-hidden rounded-card shadow-flottant"
        initial={{ rotate: -4, y: 20, opacity: 0 }}
        animate={{ rotate: 2, y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <Image src="/images/site/page-404.webp" alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </motion.div>
    </div>
  );
}
