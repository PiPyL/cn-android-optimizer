import type { Metadata } from 'next';
import { LandingPageView } from '@/components/LandingPageView';
import { getDictionary } from '@/i18n';
import { SITE_NAME, buildLandingAlternates, landingUrl } from '@/lib/site';

export const dynamic = 'force-static';

export function generateMetadata(): Metadata {
  const t = getDictionary('en');
  const ogImage = {
    url: '/og/home-en.png',
    width: 1200,
    height: 630,
    alt: t.meta.ogSubtitle,
  };
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: buildLandingAlternates('en'),
    openGraph: {
      type: 'website',
      url: landingUrl('en'),
      siteName: SITE_NAME,
      title: t.meta.title,
      description: t.meta.description,
      locale: 'en_US',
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

export default function EnglishHomePage() {
  return <LandingPageView locale="en" />;
}
