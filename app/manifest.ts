import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Umusaruro AI — RAB, Farmers & Agronomists',
    short_name: 'Umusaruro',
    description:
      'Offline-first AI crop disease surveillance and yield advisory system for RAB, Farmers (Abahinzi), and Agronomists.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#F6F8F5',
    theme_color: '#2E6F40',
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
