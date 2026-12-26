import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { ALL_FONT_VARIABLES } from '@/lib/fonts';
import {
  HREFLANG_MAP,
  LOCALE_DIR,
  NON_DEFAULT_LOCALES,
  SITE_NAME,
  SITE_URL,
  isNonDefaultLocale,
} from '@/lib/site';
import '../../globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f5f7fa',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
};

export function generateStaticParams() {
  return NON_DEFAULT_LOCALES.map((locale) => ({ locale }));
}

export default async function LocalizedRootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) notFound();

  return (
    <html
      lang={HREFLANG_MAP[locale]}
      dir={LOCALE_DIR[locale]}
      className={ALL_FONT_VARIABLES}
    >
      <body>{children}</body>
    </html>
  );
}
