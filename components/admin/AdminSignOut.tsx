'use client';

import { signOut } from 'next-auth/react';

export function AdminSignOut() {
  return (
    <button type="button" className="lien" onClick={() => signOut({ callbackUrl: '/fr' })}>
      Se déconnecter
    </button>
  );
}
