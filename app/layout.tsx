import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { ViewTransition, type ReactNode } from 'react';
import { ConsoleGhost } from '@/components/ConsoleGhost';
import { Motion, landingScript } from '@/components/Motion';
import { SiteHeader } from '@/components/SiteHeader';
import '@/styles/tokens.css';
import '@/styles/global.css';
import '@/styles/motion.css';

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
    <html lang="en-GB" className={dmSans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: landingScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to main content</a>
        <SiteHeader />
        <ViewTransition default="page">
          <div>{children}</div>
        </ViewTransition>
        <ConsoleGhost />
        <Motion />
        {/* Counts visits, without cookies. Only on Vercel, so running the site locally isn't counted. */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
