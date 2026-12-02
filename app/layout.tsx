import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import { ServiceWorkerRegistrar } from '@/components/PwaManager';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
});

export const viewport: Viewport = {
  themeColor: '#00549E',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Umusaruro AI — RAB, Farmers & Agronomists',
  description:
    'Offline-first AI crop disease surveillance and yield advisory platform for RAB, Farmers (Abahinzi), and Agronomists.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Umusaruro',
  },
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Umusaruro AI',
    description:
      'Offline-first AI crop disease surveillance and yield advisory platform for RAB, Farmers (Abahinzi), and Agronomists.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Umusaruro AI',
    description:
      'Offline-first AI crop disease surveillance and yield advisory platform for RAB, Farmers (Abahinzi), and Agronomists.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="rw"
      suppressHydrationWarning
      className={`${outfit.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen bg-[#F6F8FC] text-[#0F172A]">
        <ServiceWorkerRegistrar />
        {children}
      </body>
    </html>
  );
}
