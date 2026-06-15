import type { Metadata } from 'next';
import { Figtree } from 'next/font/google';
import './globals.scss';
import AuthProvider from '@/components/AuthProvider';
import Footer from '@/components/Footer';

const figtree = Figtree({ 
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-figtree',
});

export const metadata: Metadata = {
  title: 'Transactional Analysis Event Registration',
  description: 'Register for the Transactional Analysis event easily and quickly.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${figtree.className} ${figtree.variable}`} suppressHydrationWarning>
        <AuthProvider>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <main style={{ flex: 1 }}>{children}</main>
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}