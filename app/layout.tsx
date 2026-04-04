import type { Metadata } from 'next';
import { Manrope, Inter } from 'next/font/google';
import './globals.css';
import { Navigation } from '@/components/Navigation';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Atelier Training',
  description: 'Professional-grade hospitality service providers training tool',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body className="bg-surface font-body text-on-surface min-h-screen flex flex-col antialiased" suppressHydrationWarning>
        <Navigation />
        <div className="flex flex-1 pt-16">
          {children}
        </div>
      </body>
    </html>
  );
}
