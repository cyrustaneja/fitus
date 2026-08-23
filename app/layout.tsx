import type { Metadata, Viewport } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import VoiceLogger from '@/components/VoiceLogger';

// ─── Viewport (Next.js 15: separated from Metadata) ──────────────────────────
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#4F46E5',
};

// ─── Metadata ─────────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: {
    default: 'FitUs — Your AI Fat-Loss Coach',
    template: '%s | FitUs',
  },
  description:
    'Proactive AI fat-loss coaching. Voice log your meals, workouts, sleep and stress. Never miss a day. Built for results.',
  keywords: ['fat loss', 'AI coach', 'fitness tracker', 'calorie tracking', 'workout app'],
  authors: [{ name: 'FitUs' }],
  creator: 'FitUs',
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    title: 'FitUs — Your AI Fat-Loss Coach',
    description: 'Voice-log your food and workouts. Let AI adapt your plan daily.',
    siteName: 'FitUs',
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'FitUs',
  },
};

// ─── Root Layout ──────────────────────────────────────────────────────────────
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="app-container md:pt-20 pt-14">
          {children}
        </main>
        <VoiceLogger />
      </body>
    </html>
  );
}
