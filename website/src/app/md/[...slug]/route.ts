import { renderLandingMarkdown, renderOemMarkdown } from '@/lib/markdown';
import {
  NON_DEFAULT_LOCALES,
  OEM_SLUGS,
  isNonDefaultLocale,
  isOemSlug,
  landingUrl,
  oemUrl,
  type Locale,
  type OemSlug,
} from '@/lib/site';

export const dynamic = 'force-static';

export function generateStaticParams(): Array<{ slug: string[] }> {
  const params: Array<{ slug: string[] }> = [{ slug: ['index.html.md'] }];

  for (const oem of OEM_SLUGS) {
    params.push({ slug: ['oems', `${oem}.md`] });
  }

  for (const loc of NON_DEFAULT_LOCALES) {
    params.push({ slug: [`${loc}.md`] });
    for (const oem of OEM_SLUGS) {
      params.push({ slug: [loc, 'oems', `${oem}.md`] });
    }
  }

  return params;
}

function stripMd(part: string): string | null {
  return part.endsWith('.md') ? part.slice(0, -3) : null;
}

function resolveMarkdownRequest(
  slug: string[]
): { body: string; canonical: string } | null {
  if (slug.length === 1 && slug[0] === 'index.html.md') {
    return {
      body: renderLandingMarkdown('en'),
      canonical: landingUrl('en'),
    };
  }

  if (slug.length === 1) {
    const loc = stripMd(slug[0]);
    if (loc && isNonDefaultLocale(loc)) {
      const locale: Locale = loc;
      return {
        body: renderLandingMarkdown(locale),
        canonical: landingUrl(locale),
      };
    }
  }

  if (slug.length === 2 && slug[0] === 'oems') {
    const oemRaw = stripMd(slug[1]);
    if (oemRaw && isOemSlug(oemRaw)) {
      const oem: OemSlug = oemRaw;
      return {
        body: renderOemMarkdown('en', oem),
        canonical: oemUrl('en', oem),
      };
    }
  }

  if (slug.length === 3 && isNonDefaultLocale(slug[0]) && slug[1] === 'oems') {
    const oemRaw = stripMd(slug[2]);
    if (oemRaw && isOemSlug(oemRaw)) {
      const locale: Locale = slug[0];
      const oem: OemSlug = oemRaw;
      return {
        body: renderOemMarkdown(locale, oem),
        canonical: oemUrl(locale, oem),
      };
    }
  }

  return null;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await context.params;
  const resolved = resolveMarkdownRequest(slug);

  if (!resolved) {
    return new Response('Not found', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Robots-Tag': 'noindex',
      },
    });
  }

  return new Response(resolved.body, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'X-Robots-Tag': 'noindex',
      'Vary': 'Accept',
      'Link': `<${resolved.canonical}>; rel="canonical"`,
    },
  });
}
