import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/manrope';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cinzel/500.css';
import './globals.css';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const description = 'Sistema da Missão: catequese e presença, cronograma, ágapes, recursos, finanças e coro, em uma igreja navegável.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${SITE_NAME} · Sistema da Missão`,
  description,
  authors: [{ name: 'Mateus Quintanilha' }],
  creator: 'Mateus Quintanilha',
  icons: { icon: '/img/selo-64.png', apple: '/img/selo-192.png' },
  openGraph: { title: `${SITE_NAME} · Sistema da Missão`, description, type: 'website', locale: 'pt_BR', images: ['/img/og.jpg'] },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#0b0705',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
