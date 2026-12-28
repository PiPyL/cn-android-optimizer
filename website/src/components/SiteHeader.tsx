'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Globe, Menu, X } from 'lucide-react';
import type { LocaleDictionary } from '@/i18n/types';
import {
  LOCALE_NATIVE_NAME,
  LOCALE_ORDER,
  LOCALE_SHORT_LABEL,
  REPO_URL,
  SITE_NAME,
  landingPath,
  oemPath,
  type Locale,
  type OemSlug,
} from '@/lib/site';

interface SiteHeaderProps {
  locale: Locale;
  nav: LocaleDictionary['nav'];
  currentOemSlug?: OemSlug;
  starLabel?: string;
}

function GithubMark({ className = 'h-4 w-4 shrink-0' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function SiteHeader({ locale, nav, currentOemSlug, starLabel }: SiteHeaderProps) {
  const [langOpen, setLangOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangOpen(false);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const baseHome = landingPath(locale);
  const navLinks = [
    { href: `${baseHome}#prompts`, label: nav.prompts },
    { href: `${baseHome}#install`, label: nav.install },
    { href: `${baseHome}#oems`, label: nav.oems },
    { href: `${baseHome}#safety`, label: nav.safety },
    { href: `${baseHome}#faq`, label: nav.faq },
  ];

  const getLocaleHref = (target: Locale) =>
    currentOemSlug ? oemPath(target, currentOemSlug) : landingPath(target);

  return (
    <header
      className="sticky top-0 z-30 border-b"
      style={{
        backgroundColor: 'color-mix(in oklch, var(--paper) 94%, transparent)',
        borderColor: 'var(--line)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div className="site-container flex h-16 items-center justify-between gap-4">
        <Link
          href={baseHome}
          className="inline-flex min-h-[44px] items-center gap-2.5 font-medium"
          style={{ color: 'var(--ink)' }}
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="64" height="64" rx="12" fill="#182028" />
            <rect
              x="10"
              y="10"
              width="44"
              height="44"
              rx="7"
              stroke="#E8EDF2"
              strokeOpacity="0.22"
              strokeWidth="2"
            />
            <path
              d="M22 20H42V44H22V20Z"
              stroke="#E8EDF2"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M27 32.5L30.5 36L37.5 28"
              stroke="#22A677"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M16 26H22M16 38H22M42 26H48M42 38H48M28 14V20M36 14V20M28 44V50M36 44V50"
              stroke="#22A677"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-sm font-semibold tracking-tight sm:text-[0.95rem]">
            {SITE_NAME}
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => (
            <Link key={item.href} href={item.href} className="btn-ghost">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              aria-expanded={langOpen}
              aria-haspopup="menu"
              aria-label={nav.languageLabel}
              className="btn-secondary !min-h-[44px] !px-3 !text-sm"
            >
              <Globe className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="font-mono-tech text-xs font-medium">
                {LOCALE_SHORT_LABEL[locale]}
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
                style={{
                  transform: langOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform var(--dur-state) var(--ease-out)',
                }}
              />
            </button>

            {langOpen && (
              <div
                role="menu"
                aria-label={nav.languageLabel}
                className="absolute end-0 top-full z-40 mt-2 w-52 rounded-[8px] border p-1.5"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--line-strong)',
                  boxShadow: 'var(--shadow-popover)',
                }}
              >
                {LOCALE_ORDER.map((loc) => {
                  const active = loc === locale;
                  return (
                    <Link
                      key={loc}
                      href={getLocaleHref(loc)}
                      hrefLang={loc === 'zh' ? 'zh-Hans' : loc}
                      role="menuitem"
                      onClick={() => setLangOpen(false)}
                      className="flex min-h-[40px] items-center justify-between rounded-[6px] px-3 py-1.5 text-sm"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                        color: active ? 'var(--accent-text)' : 'var(--ink)',
                        fontWeight: active ? 600 : 400,
                      }}
                    >
                      <span>{LOCALE_NATIVE_NAME[loc]}</span>
                      <span
                        className="font-mono-tech text-xs"
                        style={{ color: active ? 'var(--accent-text)' : 'var(--ink-3)' }}
                      >
                        {LOCALE_SHORT_LABEL[loc]}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={nav.starAria}
            aria-label={nav.starAria}
            className="btn-secondary hidden whitespace-nowrap !min-h-[44px] !px-3 !text-xs sm:inline-flex"
          >
            <GithubMark className="h-4 w-4 shrink-0" />
            <span>{nav.github}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={nav.menuLabel}
            className="btn-ghost inline-flex !w-11 !px-0 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="border-t lg:hidden"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--line)',
          }}
        >
          <nav aria-label="Mobile" className="site-container flex flex-col gap-1 py-3">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-[6px] px-3 text-base font-medium"
                style={{ color: 'var(--ink)' }}
              >
                {item.label}
              </Link>
            ))}
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={starLabel ?? nav.starAria}
              className="flex min-h-[44px] items-center justify-between rounded-[6px] px-3 text-base font-medium"
              style={{ color: 'var(--ink)' }}
            >
              <span>{nav.github}</span>
              <GithubMark className="h-4 w-4 shrink-0" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
