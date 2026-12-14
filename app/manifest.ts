import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'COPA ITI Prep',
    short_name: 'COPA Prep',
    description: 'Practice and mock tests for the MP ITI Training Officer (COPA) exam.',
    start_url: '/dashboard',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f3f5fa',
    theme_color: '#1d3a72',
    categories: ['education'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Daily challenge', url: '/daily' },
      { name: 'Practice', url: '/practice' },
      { name: 'Drills', url: '/drills' },
    ],
  };
}
