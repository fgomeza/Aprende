import type { MetadataRoute } from 'next';

// Installed to the home screen, the app opens without the browser's URL bar.
// iOS ignores 'fullscreen' and opens it standalone, which also has no URL bar.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Aprende',
    short_name: 'Aprende',
    lang: 'es',
    start_url: '/',
    scope: '/',
    display: 'fullscreen',
    display_override: ['fullscreen', 'standalone'],
    orientation: 'any',
    background_color: '#fff8e8',
    theme_color: '#1f5fa8',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
