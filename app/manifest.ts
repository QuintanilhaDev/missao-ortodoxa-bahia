import type { MetadataRoute } from 'next';
import { asset, BASE, SITE_NAME } from '@/lib/model';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME, short_name: 'Missão', description: 'Plataforma da Missão Ortodoxa da Bahia', lang: 'pt-BR',
    start_url: BASE + '/', scope: BASE + '/', display: 'standalone', background_color: '#110c09', theme_color: '#110c09',
    icons: [{ src: asset('/img/selo-192.png'), sizes: '192x192', type: 'image/png' }, { src: asset('/img/selo-512.png'), sizes: '512x512', type: 'image/png' }],
  };
}
