import type { Metadata } from 'next';
import '@coconutos/ui/styles.css';
import './site.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: { default: 'Coconut UI · CoconutOS design system', template: '%s · Coconut UI' },
  description: 'Tokens, formatting rules and React components for the CoconutOS team app and client portal.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
