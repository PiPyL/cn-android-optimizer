import type { MetadataRoute } from 'next';
import {
  HREFLANG_MAP,
  LAST_VERIFIED,
  LOCALE_ORDER,
  OEM_SLUGS,
  landingUrl,
  oemUrl,
} from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  const landingLanguages: Record<string, string> = {
    'x-default': landingUrl('en'),
  };
  for (const loc of LOCALE_ORDER) {
    landingLanguages[HREFLANG_MAP[loc]] = landingUrl(loc);
  }

  for (const loc of LOCALE_ORDER) {
    entries.push({
      url: landingUrl(loc),
      lastModified: LAST_VERIFIED,
      alternates: { languages: landingLanguages },
    });
  }

  for (const slug of OEM_SLUGS) {
    const oemLanguages: Record<string, string> = {
      'x-default': oemUrl('en', slug),
    };
    for (const loc of LOCALE_ORDER) {
      oemLanguages[HREFLANG_MAP[loc]] = oemUrl(loc, slug);
    }

    for (const loc of LOCALE_ORDER) {
      entries.push({
        url: oemUrl(loc, slug),
        lastModified: LAST_VERIFIED,
        alternates: { languages: oemLanguages },
      });
    }
  }

  return entries;
}
