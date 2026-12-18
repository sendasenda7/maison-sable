import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models/User';
import { AccountNav } from '@/components/account/AccountNav';
import { AddressBook, type Address } from '@/components/account/AddressBook';
import { serializeAddresses } from '@/lib/addresses';

export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const dict = getDictionary(params.locale);
  return pageMetadata({ locale: params.locale, path: '/compte/adresses', title: dict.account.addresses, description: dict.account.addresses, noIndex: true });
}

export default async function AddressesPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const dict = getDictionary(locale);
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect(`/${locale}/connexion?callbackUrl=/${locale}/compte/adresses`);

  await connectDB();
  const user = await User.findById(session.user.id).lean();
  const addresses: Address[] = serializeAddresses(user?.addresses ?? []);

  return (
    <div className="conteneur max-w-5xl py-12 md:py-16">
      <p className="surtitre">{dict.account.title}</p>
      <h1 className="mb-10 mt-3 font-display text-5xl md:text-6xl">{dict.account.addresses}</h1>
      <AccountNav locale={locale} dict={dict} current="addresses" />
      <AddressBook initial={addresses} />
    </div>
  );
}
