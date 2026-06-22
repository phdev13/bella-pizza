import type {Metadata} from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/lib/cart-context';
import { AuthProvider } from '@/lib/auth-context';
import { Footer } from '@/components/layout/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: 'Fornália Pizzaria',
  description: 'App de delivery de pizza artesanal',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="pt-BR" className={`h-full ${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="h-full flex flex-col font-sans text-gray-900 antialiased" suppressHydrationWarning>
        <AuthProvider>
          <CartProvider>
            <div className="flex-1 shrink-0 flex flex-col">
              {children}
            </div>
            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
