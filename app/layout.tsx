import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@/lib/logo-loader/logo-loader.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'PS loader',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
