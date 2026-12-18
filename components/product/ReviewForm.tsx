'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useI18n } from '../providers/I18nProvider';
import { t } from '@/lib/i18n/format';

/** Formulaire d'avis (affiché seulement aux clients qui ont acheté la pièce). */
export function ReviewForm({ productId }: { productId: string }) {
  const { locale, dict } = useI18n();
  const r = dict.reviews;
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!rating) {
      setMessage(locale === 'fr' ? 'Choisissez une note.' : r.error);
      setState('error');
      return;
    }
    setState('sending');
    const form = new FormData(e.currentTarget);
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, rating, title: form.get('title'), body: form.get('body'), locale }),
    }).catch(() => null);
    if (res?.ok) {
      setState('done');
      router.refresh();
      return;
    }
    const data = (await res?.json().catch(() => ({}))) as { error?: string; code?: string } | undefined;
    setMessage(data?.code === 'ALREADY' ? r.already : data?.code === 'BUYERS_ONLY' ? r.buyersOnly : locale === 'fr' && data?.error ? data.error : r.error);
    setState('error');
  }

  if (state === 'done') {
    return (
      <p role="status" className="rounded-lg bg-olive/15 px-4 py-3">
        {r.thanks}
      </p>
    );
  }

  const shown = hover || rating;
  return (
    <form onSubmit={onSubmit} className="carte space-y-5 p-6">
      <h3 className="font-display text-2xl">{r.write}</h3>
      <fieldset>
        <legend className="etiquette">{r.rating}</legend>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer" onMouseEnter={() => setHover(n)}>
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="peer sr-only" />
              <span className="sr-only">{t(r.stars, { n })}</span>
              <svg viewBox="0 0 24 24" className="h-9 w-9 rounded transition peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-cognac" aria-hidden="true">
                <path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8L12 2.8Z" fill={n <= shown ? '#9A5B34' : '#DCCFBF'} />
              </svg>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="avis-titre" className="etiquette">
          {r.titleLabel}
        </label>
        <input id="avis-titre" name="title" required minLength={3} maxLength={80} className="champ" placeholder={r.titlePlaceholder} />
      </div>
      <div>
        <label htmlFor="avis-texte" className="etiquette">
          {r.body}
        </label>
        <textarea id="avis-texte" name="body" required minLength={10} maxLength={1500} rows={5} className="champ" placeholder={r.bodyPlaceholder} />
      </div>
      {state === 'error' && (
        <p role="alert" className="rounded-lg bg-[#9B2C1F]/10 px-4 py-3 text-sm text-[#7A2318]">
          {message}
        </p>
      )}
      <button type="submit" className="btn-primaire" disabled={state === 'sending'} aria-busy={state === 'sending'}>
        {state === 'sending' ? r.sending : r.submit}
      </button>
    </form>
  );
}
