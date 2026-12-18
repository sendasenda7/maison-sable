'use client';

import { signOut } from 'next-auth/react';
import { useI18n } from '../providers/I18nProvider';

export function LogoutButton({ className = 'btn-contour' }: { className?: string }) {
  const { locale, dict } = useI18n();
  return (
    <button type="button" className={className} onClick={() => signOut({ callbackUrl: `/${locale}` })}>
      {dict.nav.logout}
    </button>
  );
}
