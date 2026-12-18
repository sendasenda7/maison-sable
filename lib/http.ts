import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from './auth';

export function jsonError(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

/** Vérifie la session côté serveur. Ne jamais se fier uniquement au middleware. */
export async function requireUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { session: null, error: jsonError('Connexion requise.', 401) } as const;
  return { session, error: null } as const;
}

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { session: null, error: jsonError('Connexion requise.', 401) } as const;
  if (session.user.role !== 'admin') return { session: null, error: jsonError('Accès réservé aux administrateurs.', 403) } as const;
  return { session, error: null } as const;
}

/** Refuse les requêtes qui modifient des données depuis un autre site (protection CSRF). */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // requêtes serveur à serveur (ex. Stripe) : pas d'en-tête Origin
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
