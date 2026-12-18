import './globals.css';

// Les balises <html> et <body> sont posées par app/[locale]/layout.tsx (site)
// et app/admin/layout.tsx (back-office), pour gérer la langue et le sens d'écriture.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
