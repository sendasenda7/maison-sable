'use client';

import { useState } from 'react';
import { useI18n } from '../providers/I18nProvider';

export function ContactForm() {
  const { dict } = useI18n();
  const c = dict.contact;
  const [state, setState] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('loading');
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).catch(() => null);
    if (res?.ok) {
      form.reset();
      setState('ok');
    } else setState('error');
  }

  return (
    <form onSubmit={submit} className="grid gap-5 md:grid-cols-2">
      <div>
        <label htmlFor="c-name" className="etiquette">
          {c.name}
        </label>
        <input id="c-name" name="name" required minLength={2} maxLength={80} autoComplete="name" className="champ" />
      </div>
      <div>
        <label htmlFor="c-email" className="etiquette">
          {c.email}
        </label>
        <input id="c-email" name="email" type="email" required autoComplete="email" className="champ" dir="ltr" />
      </div>
      <div className="md:col-span-2">
        <label htmlFor="c-subject" className="etiquette">
          {c.subject}
        </label>
        <input id="c-subject" name="subject" required minLength={2} maxLength={120} className="champ" />
      </div>
      <div className="md:col-span-2">
        <label htmlFor="c-message" className="etiquette">
          {c.message}
        </label>
        <textarea id="c-message" name="message" required minLength={10} maxLength={3000} rows={6} className="champ py-3" />
      </div>
      {/* Champ piège anti-robots, invisible pour les humains */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="c-website">Site web</label>
        <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="md:col-span-2" aria-live="polite">
        {state === 'ok' && <p className="mb-4 rounded-lg bg-olive/15 px-4 py-3">{c.sent}</p>}
        {state === 'error' && <p className="mb-4 rounded-lg bg-[#9B2C1F]/10 px-4 py-3 text-[#7A2318]">{c.error}</p>}
        <button type="submit" className="btn-primaire" disabled={state === 'loading'} aria-busy={state === 'loading'}>
          {state === 'loading' ? dict.common.loading : c.send}
        </button>
      </div>
    </form>
  );
}
