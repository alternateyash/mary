import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { PinLock } from '@/components/PinLock';
import { BottomNav } from '@/components/BottomNav';
import { ProactiveWrapper } from '@/components/ProactiveWrapper';

const inter = Inter({ subsets: ['latin'] });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'Mary',
  description: 'Your personal emotional & health companion',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Mary',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen pb-20`}>
        <ThemeProvider>
          <PinLock />
          <ProactiveWrapper>
            <main className="max-w-md mx-auto min-h-screen relative shadow-2xl bg-background overflow-x-hidden">
              {children}
            </main>
            <BottomNav />
          </ProactiveWrapper>
        </ThemeProvider>
      </body>
    </html>
  );
}
