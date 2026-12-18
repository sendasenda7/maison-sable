'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { MODEL_URL } from './model';

/** Mobile : la photo studio. Ordinateur : une image fixe tirée du modèle 3D lui-même,
 * même cadrage et même éclairage, pour que la scène 3D prenne le relais sans saut. */
function Poster({ alt, hidden }: { alt: string; hidden?: boolean }) {
  return (
    <>
      <Image
        src="/images/produits/sac-heloise-1.webp"
        alt={alt}
        fill
        sizes="90vw"
        className="rounded-card object-cover shadow-flottant md:hidden"
        priority
      />
      <Image
        src="/images/site/heloise-3d.webp"
        alt={alt}
        fill
        sizes="(min-width: 1024px) 45vw, 90vw"
        className={`hidden object-contain transition-opacity duration-700 ease-out md:block ${hidden ? 'opacity-0' : 'opacity-100'}`}
        priority
        aria-hidden={hidden || undefined}
      />
    </>
  );
}

// La scène Three.js n'est chargée qu'après l'affichage de la page.
// Pendant le chargement, ou si un fichier n'arrive pas, on garde la photo : jamais d'écran d'erreur.
const Scene = dynamic(
  () =>
    import('./BagModelScene').catch((error) => {
      console.warn('[Hero3D] scène 3D indisponible, photo affichée à la place', error);
      return { default: () => null };
    }),
  { ssr: false, loading: () => null },
);

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Scène 3D de l'accueil (modèle .glb réaliste). Sur mobile, sans WebGL ou si
 * l'utilisateur préfère limiter les animations, on affiche une simple photo.
 */
export function Hero3D({ label, posterAlt }: { label: string; posterAlt: string }) {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (reduce) return;
    const ok = window.matchMedia('(min-width: 768px)').matches && supportsWebGL();
    if (!ok) return;
    let cancelled = false;
    const start = async () => {
      // On vérifie d'abord que le fichier du modèle existe : sinon, la photo reste affichée.
      const res = await fetch(MODEL_URL, { method: 'HEAD' }).catch(() => null);
      if (!cancelled && res?.ok) setEnabled(true);
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => void start());
    else setTimeout(() => void start(), 300);
    return () => {
      cancelled = true;
    };
  }, [reduce]);

  return (
    <div className="relative h-full w-full">
      {/* La scène se prépare sous l'image fixe, puis l'image s'efface en fondu. */}
      {enabled && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
          <Scene label={label} fallback={null} onReady={onReady} />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0">
        <Poster alt={posterAlt} hidden={ready} />
      </div>
    </div>
  );
}
