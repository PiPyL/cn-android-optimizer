import Link from 'next/link';
import { Star } from 'lucide-react';
import { OEM_SPECS } from '@/data/oems';
import type { LocaleDictionary } from '@/i18n/types';
import {
  LOCALE_NATIVE_NAME,
  LOCALE_ORDER,
  OEM_SLUGS,
  REPO_URL,
  SITE_NAME,
  landingMarkdownPath,
  landingPath,
  oemMarkdownPath,
  oemPath,
  type Locale,
  type OemSlug,
} from '@/lib/site';

interface SiteFooterProps {
  locale: Locale;
  footer: LocaleDictionary['footer'];
  currentOemSlug?: OemSlug;
  starLabel?: string;
}

export function SiteFooter({ locale, footer, currentOemSlug, starLabel }: SiteFooterProps) {
  const mdHref = currentOemSlug
    ? oemMarkdownPath(locale, currentOemSlug)
    : landingMarkdownPath(locale);

  return (
    <footer
      className="border-t py-14"
      style={{
        backgroundColor: 'var(--paper-2)',
        borderColor: 'var(--line)',
      }}
    >
      <div className="site-container">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="text-base font-semibold" style={{ color: 'var(--ink)' }}>
              {SITE_NAME}
            </p>
            <p className="mt-2 text-sm" style={{ color: 'var(--ink-2)' }}>
              {footer.tagline}
            </p>
            <p className="mt-4 font-mono-tech text-xs" style={{ color: 'var(--ink-3)' }}>
              {footer.metaLine}
            </p>
            <div className="mt-4 flex flex-col items-start gap-1">
              {starLabel && (
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary !min-h-[44px] !px-3.5 !text-xs"
                >
                  <Star
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={1.75}
                    style={{ color: 'var(--accent-text)' }}
                    aria-hidden="true"
                  />
                  <span>{starLabel}</span>
                </a>
              )}
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center text-sm underline underline-offset-4"
                style={{ color: 'var(--accent-text)' }}
              >
                github.com/PiPyL/cn-android-optimizer
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
              {footer.oemGuidesHeading}
            </h2>
            <ul className="mt-2 space-y-0.5 text-sm">
              {OEM_SLUGS.map((slug) => (
                <li key={slug}>
                  <Link
                    href={oemPath(locale, slug)}
                    className="inline-flex min-h-[44px] items-center hover:underline"
                    style={{ color: 'var(--ink-2)' }}
                  >
                    {OEM_SPECS[slug].brandLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
              {footer.surfacesHeading}
            </h2>
            <ul className="mt-2 space-y-0.5 font-mono-tech text-xs">
              <li>
                <a href="/llms.txt" className="inline-flex min-h-[44px] items-center hover:underline" style={{ color: 'var(--ink-2)' }}>
                  /llms.txt
                </a>
              </li>
              <li>
                <a href="/llms-full.txt" className="inline-flex min-h-[44px] items-center hover:underline" style={{ color: 'var(--ink-2)' }}>
                  /llms-full.txt
                </a>
              </li>
              <li>
                <a href={mdHref} className="inline-flex min-h-[44px] items-center hover:underline" style={{ color: 'var(--ink-2)' }}>
                  {footer.mdTwinLabel}
                </a>
              </li>
              <li>
                <a href="/sitemap.xml" className="inline-flex min-h-[44px] items-center hover:underline" style={{ color: 'var(--ink-2)' }}>
                  /sitemap.xml
                </a>
              </li>
              <li>
                <a href="/robots.txt" className="inline-flex min-h-[44px] items-center hover:underline" style={{ color: 'var(--ink-2)' }}>
                  /robots.txt
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
              {footer.languagesHeading}
            </h2>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-0.5 text-sm">
              {LOCALE_ORDER.map((loc) => (
                <li key={loc}>
                  <Link
                    href={currentOemSlug ? oemPath(loc, currentOemSlug) : landingPath(loc)}
                    hrefLang={loc === 'zh' ? 'zh-Hans' : loc}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center hover:underline"
                    style={{
                      color: loc === locale ? 'var(--accent-text)' : 'var(--ink-2)',
                      fontWeight: loc === locale ? 600 : 400,
                    }}
                  >
                    {LOCALE_NATIVE_NAME[loc]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
