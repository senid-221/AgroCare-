import type { Metadata, Viewport } from 'next';
import { ServiceWorkerRegistrar } from '@/components/PwaManager';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#00549E',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'AgroCare — RAB, Farmers & Agronomists',
  description:
    'Offline-first AI crop disease surveillance and yield advisory platform for RAB, Farmers (Abahinzi), and Agronomists.',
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
      'Offline-first AI crop disease surveillance and yield advisory platform for RAB, Farmers (Abahinzi), and Agronomists.',
    type: 'website',
    images: ['/pwa-512x512.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AgroCare',
    description:
      'Offline-first AI crop disease surveillance and yield advisory platform for RAB, Farmers (Abahinzi), and Agronomists.',
    images: ['/pwa-512x512.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="rw"
      suppressHydrationWarning
      style={{
        '--font-display': 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        '--font-body': 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        '--font-mono': 'ui-monospace, SFMono-Regular, Menlo, monospace',
      } as React.CSSProperties}
    >
      <body suppressHydrationWarning className="min-h-screen bg-[#F6F8FC] text-[#0F172A]">
        <ServiceWorkerRegistrar />
        {children}
      </body>
    </html>
  );
}
