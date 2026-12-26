import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LandingPageView } from '@/components/LandingPageView';
import { getDictionary } from '@/i18n';
import {
  HREFLANG_MAP,
  NON_DEFAULT_LOCALES,
  SITE_NAME,
  buildLandingAlternates,
  isNonDefaultLocale,
  landingUrl,
} from '@/lib/site';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return NON_DEFAULT_LOCALES.map((locale) => ({ locale }));
}

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) return {};

  const t = getDictionary(locale);
  const ogImage = {
    url: `/og/home-${locale}.png`,
    width: 1200,
    height: 630,
    alt: t.meta.ogSubtitle,
  };

  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: buildLandingAlternates(locale),
    openGraph: {
      type: 'website',
      url: landingUrl(locale),
      siteName: SITE_NAME,
      title: t.meta.title,
      description: t.meta.description,
      locale: HREFLANG_MAP[locale],
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: t.meta.title,
      description: t.meta.description,
      images: [ogImage.url],
    },
  };
}

export default async function LocalizedHomePage({ params }: Props) {
  const { locale } = await params;
  if (!isNonDefaultLocale(locale)) notFound();
  return <LandingPageView locale={locale} />;
}
