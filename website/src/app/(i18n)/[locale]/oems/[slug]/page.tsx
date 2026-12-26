import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OemGuideView } from '@/components/OemGuideView';
import { OEM_SPECS } from '@/data/oems';
import { getDictionary } from '@/i18n';
import { formatOemTitle } from '@/lib/markdown';
import {
  HREFLANG_MAP,
  LAST_VERIFIED,
  NON_DEFAULT_LOCALES,
  OEM_SLUGS,
  SITE_NAME,
  buildOemAlternates,
  isNonDefaultLocale,
  isOemSlug,
  oemUrl,
} from '@/lib/site';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return NON_DEFAULT_LOCALES.flatMap((locale) =>
    OEM_SLUGS.map((slug) => ({ locale, slug }))
  );
}

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isNonDefaultLocale(locale) || !isOemSlug(slug)) return {};

  const t = getDictionary(locale);
  const spec = OEM_SPECS[slug];
  const title = formatOemTitle(t.oemPage.titleTemplate, spec.brandLabel, spec.osLabel);
  const description = formatOemTitle(
    t.oemPage.descriptionTemplate,
    spec.brandLabel,
    spec.osLabel
  );
  const ogImage = {
    url: `/og/oem-${slug}.png`,
    width: 1200,
    height: 630,
    alt: title,
  };

  return {
    title,
    description,
    alternates: buildOemAlternates(locale, slug),
    openGraph: {
      type: 'article',
      url: oemUrl(locale, slug),
      siteName: SITE_NAME,
      title,
      description,
      locale: HREFLANG_MAP[locale],
      modifiedTime: LAST_VERIFIED,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage.url],
    },
  };
}

export default async function LocalizedOemPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isNonDefaultLocale(locale) || !isOemSlug(slug)) notFound();
  return <OemGuideView locale={locale} slug={slug} />;
}
