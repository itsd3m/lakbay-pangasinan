import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { HeaderNavigation, SiteFooter } from '@/components/organisms';
import { SITE } from '@/lib/site';
import '@/styles/globals.css';

// Self-hosted variable fonts (one small file each), preloaded and with size-matched fallbacks to avoid layout shift.
const jakarta = localFont({
  src: '../fonts/plus-jakarta-sans-latin-wght-normal.woff2',
  variable: '--font-jakarta',
  weight: '200 800',
  display: 'swap',
});
const fraunces = localFont({
  src: '../fonts/fraunces-latin-wght-normal.woff2',
  variable: '--font-fraunces',
  weight: '100 900',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE.url}/`),
  title: { default: `${SITE.title} · ${SITE.name}`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author }],
  keywords: ['Pangasinan', 'heritage', 'tourism', 'Hundred Islands', 'Bolinao', 'Balungao', 'Philippines'],
  alternates: { canonical: './' },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: 'en_PH',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#1E3A64',
  width: 'device-width',
  initialScale: 1,
};

/** Page template shared by every route: skip link, header, main landmark, footer. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${fraunces.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <HeaderNavigation />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
