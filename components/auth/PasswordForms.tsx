'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useI18n } from '../providers/I18nProvider';

const errorBox = 'rounded-lg bg-[#9B2C1F]/10 px-4 py-3 text-sm text-[#7A2318]';
const okBox = 'rounded-lg bg-olive/15 px-4 py-3 text-sm';

/** Demande d'un lien de réinitialisation. La réponse est la même que le compte existe ou non. */
export function ForgotPasswordForm() {
  const { locale, dict } = useI18n();
  const a = dict.auth;
  const [state, setState] = useState<'idle' | 'loading' | 'sent' | 'error' | 'tooMany'>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('loading');
    const email = String(new FormData(e.currentTarget).get('email') ?? '');
    try {
      const res = await fetch('/api/password/forgot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, locale }) });
      setState(res.ok ? 'sent' : res.status === 429 ? 'tooMany' : 'error');
    } catch {
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div className="space-y-6">
        <p role="status" className={okBox}>
          {a.forgotSent}
        </p>
        <Link href={`/${locale}/connexion`} className="lien font-medium">
          {a.backToLogin}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="etiquette">
          {a.email}
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className="champ" dir="ltr" />
      </div>
      {(state === 'error' || state === 'tooMany') && (
        <p role="alert" className={errorBox}>
          {state === 'tooMany' ? a.tooMany : a.genericError}
        </p>
      )}
      <button type="submit" className="btn-primaire w-full" disabled={state === 'loading'} aria-busy={state === 'loading'}>
        {state === 'loading' ? a.loading : a.forgotCta}
      </button>
      <p className="text-center text-sm">
        <Link href={`/${locale}/connexion`} className="lien font-medium">
          {a.backToLogin}
        </Link>
      </p>
    </form>
  );
}

/** Choix du nouveau mot de passe à partir du lien reçu par e-mail. */
export function ResetPasswordForm() {
  const { locale, dict } = useI18n();
  const a = dict.auth;
  const token = useSearchParams().get('jeton') ?? '';
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'invalid' | 'error'>(token ? 'idle' : 'invalid');
  const [message, setMessage] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('loading');
    const password = String(new FormData(e.currentTarget).get('password') ?? '');
    try {
      const res = await fetch('/api/password/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, password }) });
      if (res.ok) return setState('done');
      const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
      if (data.code === 'INVALID') return setState('invalid');
      setMessage(res.status === 429 ? a.tooMany : locale === 'fr' && data.error ? data.error : a.passwordHint);
      setState('error');
    } catch {
      setMessage(a.genericError);
      setState('error');
    }
  }

  if (state === 'done' || state === 'invalid') {
    return (
      <div className="space-y-6">
        <p role={state === 'done' ? 'status' : 'alert'} className={state === 'done' ? okBox : errorBox}>
          {state === 'done' ? a.resetDone : a.resetInvalid}
        </p>
        <Link href={`/${locale}/${state === 'done' ? 'connexion' : 'mot-de-passe-oublie'}`} className="btn-primaire inline-flex">
          {state === 'done' ? a.loginCta : a.forgotCta}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label htmlFor="password" className="etiquette">
          {a.newPassword}
        </label>
        <input id="password" name="password" type="password" required minLength={10} maxLength={100} autoComplete="new-password" className="champ" dir="ltr" aria-describedby="aide-mdp" />
        <p id="aide-mdp" className="mt-1.5 text-xs text-olive-dark">
          {a.passwordHint}
        </p>
      </div>
      {state === 'error' && (
        <p role="alert" className={errorBox}>
          {message}
        </p>
      )}
      <button type="submit" className="btn-primaire w-full" disabled={state === 'loading'} aria-busy={state === 'loading'}>
        {state === 'loading' ? a.loading : a.resetCta}
      </button>
    </form>
  );
}
