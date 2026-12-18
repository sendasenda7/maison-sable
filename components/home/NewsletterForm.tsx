'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useI18n } from '../providers/I18nProvider';
import { IconArrow, IconCheck } from '../ui/icons';

export function NewsletterForm() {
  const { locale, dict } = useI18n();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale }),
      });
      setState(res.ok ? 'ok' : 'error');
      if (res.ok) setEmail('');
    } catch {
      setState('error');
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
      <label htmlFor="newsletter-email" className="text-xs uppercase tracking-large">
        {dict.home.emailLabel}
      </label>
      <div className="flex border-b border-expresso">
        <input
          id="newsletter-email"
          size={1}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state !== 'loading') setState('idle');
          }}
          placeholder={dict.home.emailPlaceholder}
          className="min-h-[52px] min-w-0 flex-1 bg-transparent text-lg placeholder:text-olive-dark/70 focus:outline-none"
          aria-invalid={state === 'error'}
          aria-describedby="newsletter-retour"
        />
        <button type="submit" disabled={state === 'loading'} className="flex min-h-[52px] items-center gap-2 ps-4 text-sm uppercase tracking-[0.12em] hover:text-cognac-dark disabled:opacity-50">
          {dict.home.subscribe} <IconArrow />
        </button>
      </div>
      <div id="newsletter-retour" aria-live="polite" className="min-h-[20px] text-sm">
        <AnimatePresence mode="wait">
          {state === 'ok' && (
            <motion.p key="ok" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-olive-dark">
              <IconCheck /> {dict.home.newsletterOk}
            </motion.p>
          )}
          {state === 'error' && (
            <motion.p key="ko" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-[#9B2C1F]">
              {dict.home.newsletterError}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <p className="text-xs text-olive-dark">{dict.home.newsletterNote}</p>
    </form>
  );
}
