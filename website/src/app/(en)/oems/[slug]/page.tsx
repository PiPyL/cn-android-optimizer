import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OemGuideView } from '@/components/OemGuideView';
import { OEM_SPECS } from '@/data/oems';
import { getDictionary } from '@/i18n';
import { formatOemTitle } from '@/lib/markdown';
import {
  LAST_VERIFIED,
  OEM_SLUGS,
  SITE_NAME,
  buildOemAlternates,
  isOemSlug,
  oemUrl,
} from '@/lib/site';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return OEM_SLUGS.map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isOemSlug(slug)) return {};

  const t = getDictionary('en');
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
    alternates: buildOemAlternates('en', slug),
    openGraph: {
      type: 'article',
      url: oemUrl('en', slug),
      siteName: SITE_NAME,
      title,
      description,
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

export default async function EnglishOemPage({ params }: Props) {
  const { slug } = await params;
  if (!isOemSlug(slug)) notFound();
  return <OemGuideView locale="en" slug={slug} />;
}
