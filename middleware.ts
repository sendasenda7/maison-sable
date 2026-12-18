import { NextResponse, type NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { defaultLocale, isLocale, type Locale } from './lib/i18n/config';

function detectLocale(req: NextRequest): Locale {
  const cookie = req.cookies.get('NEXT_LOCALE')?.value;
  if (isLocale(cookie)) return cookie;
  const header = req.headers.get('accept-language') ?? '';
  for (const part of header.split(',')) {
    const code = part.split(';')[0].trim().slice(0, 2).toLowerCase();
    if (isLocale(code)) return code;
  }
  return defaultLocale;
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // Back-office : réservé au rôle admin (vérifié aussi dans chaque route API).
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (token?.role !== 'admin') {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Accès réservé aux administrateurs.' }, { status: token ? 403 : 401 });
      }
      const url = req.nextUrl.clone();
      url.pathname = `/${detectLocale(req)}/connexion`;
      url.search = `?callbackUrl=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (pathname.startsWith('/api')) return NextResponse.next();

  const segment = pathname.split('/')[1];
  if (!isLocale(segment)) {
    const url = req.nextUrl.clone();
    url.pathname = `/${detectLocale(req)}${pathname === '/' ? '' : pathname}`;
    url.search = search;
    return NextResponse.redirect(url);
  }

  // Espace client : connexion obligatoire.
  if (pathname.startsWith(`/${segment}/compte`)) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      const url = req.nextUrl.clone();
      url.pathname = `/${segment}/connexion`;
      url.search = `?callbackUrl=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }
  }

  const res = NextResponse.next();
  res.cookies.set('NEXT_LOCALE', segment, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
  return res;
}

export const config = {
  // Tout sauf les fichiers statiques, les images et les fichiers générés.
  matcher: ['/((?!_next|images|uploads|models|draco|favicon.ico|icon.svg|og.jpg|robots.txt|sitemap.xml|.*\\.(?:webp|jpg|png|svg|woff2|ico|txt|xml|glb|gltf|wasm|js)$).*)'],
};

