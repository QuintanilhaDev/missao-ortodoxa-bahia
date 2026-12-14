import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/manrope';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cinzel/500.css';
import './globals.css';
import { asset, BASE, SITE_NAME, SITE_URL } from '@/lib/model';

const description = 'Plataforma da Missão: catequese com agenda, gravações e dúvidas, cronograma, ágapes, recursos, coro e tarefas.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL + BASE + '/'),
  title: SITE_NAME,
  description,
  applicationName: SITE_NAME,
  authors: [{ name: 'Mateus Quintanilha' }],
  creator: 'Mateus Quintanilha',
  manifest: asset('/manifest.webmanifest'),
  icons: { icon: asset('/img/selo-64.png'), apple: asset('/img/selo-192.png') },
  openGraph: { title: SITE_NAME, description, type: 'website', locale: 'pt_BR', images: [asset('/img/selo-512.png')] },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#110c09', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" data-tema="escuro">
      <body>{children}</body>
    </html>
  );
}
