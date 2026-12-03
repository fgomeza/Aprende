import type { Metadata, Viewport } from 'next';
import { FullscreenToggle } from '@/components/FullscreenToggle';
import { SpeechRoot } from '@/components/SpeechRoot';
import { UpdateRoot } from '@/components/UpdateRoot';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Aprende', template: '%s · Aprende' },
  icons: {
    icon: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Ctext y=%22.9em%22 font-size=%2290%22%3E%F0%9F%94%AC%3C/text%3E%3C/svg%3E',
    apple: '/apple-touch-icon.png',
  },
  // Added to the home screen on iPhone/iPad, it opens without Safari's URL bar.
  appleWebApp: { capable: true, title: 'Aprende', statusBarStyle: 'default' },
};

// 'cover' uses the whole screen in landscape; globals.css keeps content inside the safe area.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1f5fa8',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <SpeechRoot />
        <UpdateRoot />
        <FullscreenToggle />
        <main id="app" tabIndex={-1}>
          {children}
        </main>
      </body>
    </html>
  );
}
