import Link from 'next/link';
import { display, sans } from '@/lib/fonts';

// Filet de sécurité pour les adresses hors des sections connues.
export default function GlobalNotFound() {
  return (
    <html lang="fr">
      <body className={`${display.variable} ${sans.variable} flex min-h-screen items-center justify-center bg-sable p-6 text-center text-expresso`}>
        <main>
          <p className="surtitre">404</p>
          <h1 className="mt-4 font-display text-5xl">Cette page s’est égarée.</h1>
          <Link href="/fr" className="btn-primaire mt-8">
            Retour à l’accueil
          </Link>
        </main>
      </body>
    </html>
  );
}
