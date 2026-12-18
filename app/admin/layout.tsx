import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { display, sans } from '@/lib/fonts';
import { Logo } from '@/components/brand/Logo';
import { AdminNav } from '@/components/admin/AdminNav';
import { AdminSignOut } from '@/components/admin/AdminSignOut';

export const metadata: Metadata = {
  title: { default: 'Administration — Maison Sable', template: '%s — Admin Maison Sable' },
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Double vérification côté serveur (le middleware filtre déjà l'accès).
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'admin') redirect('/fr/connexion?callbackUrl=/admin');

  return (
    <html lang="fr" dir="ltr" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen bg-creme text-expresso">
        <a href="#contenu-admin" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded focus:bg-expresso focus:px-4 focus:py-2 focus:text-creme">
          Aller au contenu
        </a>
        <div className="lg:flex">
          <aside className="border-b border-ligne bg-sable lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-e">
            <div className="flex items-center justify-between px-6 py-5 lg:block">
              <Link href="/admin" aria-label="Tableau de bord">
                <Logo className="h-5 w-[180px]" />
              </Link>
              <p className="text-xs uppercase tracking-large text-olive-dark lg:mt-2">Back-office</p>
            </div>
            <AdminNav />
            <div className="hidden px-6 pt-8 text-sm lg:block">
              <p className="text-olive-dark">Connecté : {session.user.name}</p>
              <div className="mt-3 flex flex-col items-start gap-2">
                <Link href="/fr" className="lien">
                  Voir la boutique
                </Link>
                <AdminSignOut />
              </div>
            </div>
          </aside>
          <main id="contenu-admin" className="min-w-0 flex-1 px-5 py-8 md:px-10 md:py-10">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
