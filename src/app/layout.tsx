import type { Metadata } from 'next';
import { Playfair_Display, Cormorant_Garamond, Inter } from 'next/font/google';
import '@/styles/globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/components/shared/AuthProvider';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  preload: false,
  adjustFontFallback: false,
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-cormorant',
  display: 'swap',
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  preload: false,
  adjustFontFallback: false,
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['300', '400', '500', '600'],
  preload: false,
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'Nepalese Food Critic — Hospitality & Food Editorial',
    template: '%s | Nepalese Food Critic',
  },
  description: 'Discover Nepali hotels, restaurants, and culinary experiences through editorial reviews and curated stories.',
  keywords: ['hotel reviews', 'restaurant reviews', 'fine dining', 'luxury hotels', 'travel', 'food', 'hospitality'],
  authors: [{ name: 'Nepalese Food Critic' }],
  creator: 'Nepalese Food Critic',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_SITE_URL,
    siteName: 'Nepalese Food Critic',
    title: 'Nepalese Food Critic',
    description: 'Premium editorial platform for hospitality and culinary experiences.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nepalese Food Critic',
    description: 'Premium editorial platform for hospitality and culinary experiences.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${cormorant.variable} ${inter.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body className="bg-ivory text-charcoal antialiased">
        <AuthProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1A1A1A',
                color: '#FAF7F2',
                fontSize: '14px',
                fontFamily: 'var(--font-inter)',
                borderRadius: '2px',
                padding: '12px 16px',
              },
              success: {
                iconTheme: { primary: '#C9A84C', secondary: '#FAF7F2' },
              },
              error: {
                iconTheme: { primary: '#C4704A', secondary: '#FAF7F2' },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
