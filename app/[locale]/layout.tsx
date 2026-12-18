import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { arabic, display, sans } from '@/lib/fonts';
import { dir, isLocale, locales, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { SITE_URL, pageMetadata } from '@/lib/seo';
import { Providers } from '@/components/providers/Providers';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = (isLocale(params.locale) ? params.locale : 'fr') as Locale;
  const dict = getDictionary(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${dict.meta.siteName} — ${dict.meta.tagline}`, template: `%s — ${dict.meta.siteName}` },
    applicationName: 'Maison Sable',
    ...pageMetadata({ locale, path: '', title: `${dict.meta.siteName} — ${dict.meta.tagline}`, description: dict.meta.description }),
  };
}

export const viewport: Viewport = { themeColor: '#EFE6DA', width: 'device-width', initialScale: 1 };

export default function LocaleLayout({ children, params }: { children: React.ReactNode; params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const dict = getDictionary(locale);

  return (
    <html lang={locale} dir={dir(locale)} className={`${display.variable} ${sans.variable} ${arabic.variable}`}>
      <body className="flex min-h-screen flex-col">
        <Providers locale={locale} dict={dict}>
          <Header />
          <main id="contenu" className="flex-1" tabIndex={-1}>
            {children}
          </main>
          <Footer locale={locale} dict={dict} />
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
