import localFont from 'next/font/local';

// Polices auto-hébergées (aucune requête vers Google) : plus rapide et compatible avec la CSP.
export const display = localFont({
  src: [
    { path: '../app/fonts/bodoni-moda-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../app/fonts/bodoni-moda-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: '../app/fonts/bodoni-moda-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../app/fonts/bodoni-moda-latin-500-italic.woff2', weight: '500', style: 'italic' },
  ],
  variable: '--font-display',
  display: 'swap',
});

export const sans = localFont({
  src: [
    { path: '../app/fonts/jost-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../app/fonts/jost-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-sans',
  display: 'swap',
});

export const arabic = localFont({
  src: [
    { path: '../app/fonts/noto-naskh-arabic-arabic-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../app/fonts/noto-naskh-arabic-arabic-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-arabic',
  display: 'swap',
  preload: false,
});
