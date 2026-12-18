import Image from 'next/image';
import { Suspense } from 'react';
import type { Dictionary } from '@/lib/i18n/dictionaries/fr';
import { AuthForm } from './AuthForm';
import { ForgotPasswordForm, ResetPasswordForm } from './PasswordForms';

type Mode = 'login' | 'register' | 'forgot' | 'reset';

export function AuthPage({ mode, dict }: { mode: Mode; dict: Dictionary }) {
  const a = dict.auth;
  const title = { login: a.loginTitle, register: a.registerTitle, forgot: a.forgotTitle, reset: a.resetTitle }[mode];
  const intro = { login: a.loginIntro, register: a.registerIntro, forgot: a.forgotIntro, reset: a.resetIntro }[mode];
  return (
    <div className="conteneur grid min-h-[70vh] items-center gap-12 py-12 md:grid-cols-2 md:py-20">
      <div className="relative hidden h-[620px] overflow-hidden rounded-card md:block">
        <Image src="/images/site/apropos-artisan.webp" alt="" fill sizes="50vw" className="object-cover" priority />
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="font-display text-5xl md:text-6xl">{title}</h1>
        <p className="mb-10 mt-3">{intro}</p>
        <Suspense>
          {mode === 'forgot' ? <ForgotPasswordForm /> : mode === 'reset' ? <ResetPasswordForm /> : <AuthForm mode={mode} />}
        </Suspense>
      </div>
    </div>
  );
}
