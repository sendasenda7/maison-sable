'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useI18n } from '../providers/I18nProvider';

/** Formulaire de connexion ou d'inscription (e-mail + mot de passe). */
export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { locale, dict } = useI18n();
  const a = dict.auth;
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // N'accepte que des redirections internes (évite les redirections ouvertes).
  const raw = params.get('callbackUrl') ?? '';
  const callbackUrl = raw.startsWith('/') && !raw.startsWith('//') ? raw : `/${locale}/compte`;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const email = String(form.get('email') ?? '');
    const password = String(form.get('password') ?? '');

    try {
      if (mode === 'register') {
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: form.get('name'), email, password, locale }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
          setError(data.code === 'EXISTS' ? a.exists : data.code === 'TOO_MANY' ? a.tooMany : locale === 'fr' && data.error ? data.error : a.genericError);
          setLoading(false);
          return;
        }
      }
      const result = await signIn('credentials', { email, password, redirect: false });
      if (!result || result.error) {
        setError(result?.error === 'TOO_MANY' ? a.tooMany : a.invalid);
        setLoading(false);
        return;
      }
      // Un administrateur arrive directement sur le tableau de bord.
      const session = await fetch('/api/auth/session').then((r) => r.json()).catch(() => null);
      const target = session?.user?.role === 'admin' && !raw ? '/admin' : callbackUrl;
      router.replace(target);
      router.refresh();
    } catch {
      setError(a.genericError);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate={false}>
      {mode === 'register' && (
        <div>
          <label htmlFor="name" className="etiquette">
            {a.name}
          </label>
          <input id="name" name="name" required minLength={2} maxLength={80} autoComplete="name" className="champ" />
        </div>
      )}
      <div>
        <label htmlFor="email" className="etiquette">
          {a.email}
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className="champ" dir="ltr" />
      </div>
      <div>
        <label htmlFor="password" className="etiquette">
          {a.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={mode === 'register' ? 10 : 1}
          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          className="champ"
          dir="ltr"
          aria-describedby={mode === 'register' ? 'aide-mdp' : undefined}
        />
        {mode === 'register' && (
          <p id="aide-mdp" className="mt-1.5 text-xs text-olive-dark">
            {a.passwordHint}
          </p>
        )}
        {mode === 'login' && (
          <p className="mt-2 text-end text-sm">
            <Link href={`/${locale}/mot-de-passe-oublie`} className="lien">
              {a.forgotLink}
            </Link>
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-[#9B2C1F]/10 px-4 py-3 text-sm text-[#7A2318]">
          {error}
        </p>
      )}
      <button type="submit" className="btn-primaire w-full" disabled={loading} aria-busy={loading}>
        {loading ? a.loading : mode === 'login' ? a.loginCta : a.registerCta}
      </button>
      <p className="text-center text-sm">
        {mode === 'login' ? a.noAccount : a.haveAccount}{' '}
        <Link href={`/${locale}/${mode === 'login' ? 'inscription' : 'connexion'}${raw ? `?callbackUrl=${encodeURIComponent(raw)}` : ''}`} className="lien font-medium">
          {mode === 'login' ? a.registerTitle : a.loginTitle}
        </Link>
      </p>
    </form>
  );
}
