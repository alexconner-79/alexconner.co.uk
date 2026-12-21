import type { Metadata } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/SiteHeader';
import '@/styles/tokens.css';
import '@/styles/global.css';

const dmSans = localFont({
  src: [
    { path: '../fonts/dm-sans-latin-opsz-normal.woff2', weight: '100 1000', style: 'normal' },
    { path: '../fonts/dm-sans-latin-opsz-italic.woff2', weight: '100 1000', style: 'italic' },
  ],
  variable: '--font-dm-sans',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.alexconner.co.uk'),
  title: { default: 'Alex Conner, Principal Product Designer', template: '%s | Alex Conner' },
  description: 'Principal Product Designer building AI-native products in code.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={dmSans.variable}>
      <body>
        <a className="skip-link" href="#main">Skip to main content</a>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
