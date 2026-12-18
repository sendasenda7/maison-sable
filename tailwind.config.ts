import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sable: '#EFE6DA',
        creme: '#FAF7F2',
        cognac: { DEFAULT: '#9A5B34', dark: '#7E4724', light: '#C98A5E' },
        expresso: '#2B1D16',
        olive: { DEFAULT: '#6B6B4E', dark: '#53533A' },
        ligne: '#DCCFBF',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        arabic: ['var(--font-arabic)', 'Tahoma', 'sans-serif'],
      },
      borderRadius: { card: '10px' },
      boxShadow: {
        doux: '0 10px 30px -12px rgba(43, 29, 22, 0.18)',
        flottant: '0 30px 60px -25px rgba(43, 29, 22, 0.35)',
      },
      letterSpacing: { large: '0.16em' },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        defile: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
      },
      animation: {
        shimmer: 'shimmer 1.4s infinite',
        defile: 'defile 40s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
