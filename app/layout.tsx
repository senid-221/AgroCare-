import type { Metadata, Viewport } from 'next';
import { ServiceWorkerRegistrar } from '@/components/PwaManager';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#1453B8',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'AgroCare — RAB, Farmers & Agronomists',
  description:
    'AI crop and livestock disease diagnosis, research and farm health support for Rwanda.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'AgroCare',
  },
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'AgroCare',
    description:
      'AI crop and livestock disease diagnosis, research and farm health support for Rwanda.',
    type: 'website',
    images: ['/pwa-512x512.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AgroCare',
    description:
      'AI crop and livestock disease diagnosis, research and farm health support for Rwanda.',
    images: ['/pwa-512x512.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="rw"
      suppressHydrationWarning
      style={{
        '--font-display': '"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif',
        '--font-body': '"DM Sans", ui-sans-serif, system-ui, -apple-system, sans-serif',
        '--font-mono': 'ui-monospace, SFMono-Regular, Menlo, monospace',
      } as React.CSSProperties}
    >
      <body suppressHydrationWarning className="min-h-screen bg-cream text-ink">
        <ServiceWorkerRegistrar />
        {children}
      </body>
    </html>
  );
}
