import type { Metadata, Viewport } from 'next';
import { ALL_FONT_VARIABLES } from '@/lib/fonts';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import '../globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f5f7fa',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
};

export default function EnglishRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr" className={ALL_FONT_VARIABLES}>
      <body>{children}</body>
    </html>
  );
}
