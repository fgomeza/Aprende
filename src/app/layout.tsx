import type { Metadata, Viewport } from 'next';
import { SpeechRoot } from '@/components/SpeechRoot';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Aprende', template: '%s · Aprende' },
  icons: {
    icon: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Ctext y=%22.9em%22 font-size=%2290%22%3E%F0%9F%94%AC%3C/text%3E%3C/svg%3E',
  },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <SpeechRoot />
        <main id="app" tabIndex={-1}>
          {children}
        </main>
      </body>
    </html>
  );
}
