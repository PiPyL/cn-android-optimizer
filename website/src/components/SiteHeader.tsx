'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Globe, Menu, Star, X } from 'lucide-react';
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
            className="btn-secondary hidden whitespace-nowrap !px-3 !text-xs sm:inline-flex"
          >
            <Star
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={1.75}
              style={{ color: 'var(--accent-text)' }}
              aria-hidden="true"
            />
            <span>{nav.starShort}</span>
            <span className="sr-only"> (GitHub)</span>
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
              className="flex min-h-[44px] items-center justify-between rounded-[6px] px-3 text-base font-medium"
              style={{ color: 'var(--accent-text)' }}
            >
              <span>{starLabel ?? nav.starShort}</span>
              <Star className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
