import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import { AuthInitializer } from '@/components/features/AuthInitializer';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-plus-jakarta-sans',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    default: 'ReloScore — Compare Cities for Your Next Move',
    template: '%s | ReloScore',
  },
  description:
    'Compare US cities side by side with transparent, formula-driven relocation scores. Climate comfort, affordability, and demographic strength — scored and explained.',
  keywords: [
    'city comparison',
    'relocation score',
    'compare cities',
    'best city to live',
    'cost of living comparison',
    'climate comparison',
    'US cities',
    'where to move',
    'relocation tool',
  ],
  openGraph: {
    title: 'ReloScore — Compare Cities for Your Next Move',
    description:
      'Transparent, formula-driven relocation scores. Compare climate, affordability, and demographics side by side.',
    type: 'website',
    siteName: 'ReloScore',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ReloScore — Compare Cities for Your Next Move',
    description:
      'Transparent, formula-driven relocation scores. Compare climate, affordability, and demographics side by side.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-bg text-text-primary font-body antialiased">
        <AuthInitializer>{children}</AuthInitializer>
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
