import Link from 'next/link';
import { ArrowRight, CheckCircle2, MessageSquare, ShieldCheck, Star } from 'lucide-react';
import { CORE_ECOSYSTEM, OEM_SPECS, SIMULATOR_OEM_ORDER } from '@/data/oems';
import { getDictionary } from '@/i18n';
import {
  LAST_VERIFIED,
  REPO_URL,
  SITE_NAME,
  SITE_URL,
  VERSION,
  landingMarkdownPath,
  landingMarkdownUrl,
  landingUrl,
  oemPath,
  type Locale,
} from '@/lib/site';
import { InstallTabs } from './InstallTabs';
import { JsonLd } from './JsonLd';
import { OemSimulator } from './OemSimulator';
import { PageActions } from './PageActions';
import { PromptGallery } from './PromptGallery';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

interface LandingPageViewProps {
  locale: Locale;
}

export function LandingPageView({ locale }: LandingPageViewProps) {
  const t = getDictionary(locale);
  const canonical = landingUrl(locale);
  const mdUrl = landingMarkdownUrl(locale);
  const mdPath = landingMarkdownPath(locale);

  const [leadM3, leadM6, ...otherModules] = t.modulesSection.items;

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    sameAs: [REPO_URL],
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: locale === 'zh' ? 'zh-Hans' : locale,
  };

  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'macOS, Linux, Windows, Android',
    softwareVersion: VERSION,
    dateModified: LAST_VERIFIED,
    license: 'https://opensource.org/licenses/MIT',
    url: canonical,
    downloadUrl: REPO_URL,
    description: t.meta.description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <>
      <JsonLd data={orgSchema} />
      <JsonLd data={websiteSchema} />
      <JsonLd data={softwareSchema} />

      <SiteHeader locale={locale} nav={t.nav} starLabel={t.starSection.primaryCta} />

      <main>
        {/* 1. HERO: Asymmetric Grid + Plain-Language Chat-to-Safe-Action Card */}
        <section className="flex items-center py-12 sm:py-16 lg:min-h-[min(92dvh,820px)] lg:py-20">
          <div className="site-container">
            <div className="grid min-w-0 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="min-w-0 lg:col-span-6">
                <p className="eyebrow-label">{t.hero.eyebrow}</p>
                <h1
                  className="mt-3"
                  style={{ fontSize: 'var(--step-4)', lineHeight: 'var(--leading-display)' }}
                >
                  {t.hero.headline}
                </h1>
                <p
                  className="mt-5 text-base sm:text-[1.0625rem]"
                  style={{ color: 'var(--ink-2)', maxWidth: '46ch' }}
                >
                  {t.hero.subhead}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a href="#install" className="btn-primary">
                    <span>{t.hero.primaryCta}</span>
                    <ArrowRight
                      className="h-4 w-4 rtl:rotate-180"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </a>
                  <a href="#prompts" className="btn-secondary">
                    {t.hero.secondaryCta}
                  </a>
                </div>

                <PageActions
                  title={t.meta.title}
                  canonicalUrl={canonical}
                  markdownUrl={mdUrl}
                  markdownPath={mdPath}
                  labels={t.pageActions}
                />
              </div>

              {/* Signature Element: Plain-Language Chat -> Safe 4-Step Action Card */}
              <div className="min-w-0 lg:col-span-6">
                <div className="surface-panel overflow-hidden">
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3.5"
                    style={{ backgroundColor: 'var(--paper-2)', borderColor: 'var(--line)' }}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck
                        className="h-4 w-4 shrink-0"
                        strokeWidth={1.75}
                        style={{ color: 'var(--accent-text)' }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                        {t.hero.chatCardHeader}
                      </span>
                    </div>
                    <span className="font-mono-tech text-xs font-medium" style={{ color: 'var(--accent-text)' }}>
                      {t.hero.chatCardBadge}
                    </span>
                  </div>

                  {/* Plain-language user bubble */}
                  <div
                    className="border-b px-5 py-4"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--line)',
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <MessageSquare
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={1.75}
                        style={{ color: 'var(--accent-text)' }}
                        aria-hidden="true"
                      />
                      <p
                        className="text-xs font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--accent-text)' }}
                      >
                        {t.hero.userSaysLabel}
                      </p>
                    </div>
                    <p
                      className="mt-2 text-sm font-medium leading-relaxed"
                      style={{ color: 'var(--ink)' }}
                    >
                      {t.hero.userSaysQuote}
                    </p>
                  </div>

                  <div className="divide-y" style={{ borderColor: 'var(--line)' }}>
                    {t.hero.specRows.map((row) => (
                      <div
                        key={row.step}
                        className="grid grid-cols-12 items-center gap-3 px-5 py-3.5"
                        style={{ borderColor: 'var(--line)' }}
                      >
                        <span
                          className="col-span-2 font-mono-tech text-xs font-semibold tabular-nums sm:col-span-1"
                          style={{ color: 'var(--ink-3)' }}
                        >
                          {row.step}
                        </span>
                        <div className="col-span-10 sm:col-span-7">
                          <p className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                            {row.label}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                            {row.value}
                          </p>
                        </div>
                        <div className="col-span-12 flex justify-start sm:col-span-4 sm:justify-end">
                          <span className="status-pill status-verified font-mono-tech">
                            {row.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    className="border-t px-5 py-3 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--paper-2)',
                      borderColor: 'var(--line)',
                      color: 'var(--ink-2)',
                    }}
                  >
                    {t.hero.specFooter}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. WHAT TO ASK: 6 COPYABLE PLAIN-LANGUAGE PROMPTS */}
        <section id="prompts" className="section-band" style={{ backgroundColor: 'var(--surface)' }}>
          <div className="site-container">
            <div className="max-w-3xl">
              <h2 style={{ fontSize: 'var(--step-3)' }}>{t.promptsSection.heading}</h2>
              <p className="mt-3 text-base" style={{ color: 'var(--ink-2)' }}>
                {t.promptsSection.subhead}
              </p>
            </div>

            <div className="mt-8">
              <PromptGallery section={t.promptsSection} />
            </div>
          </div>
        </section>

        {/* 3. 10-SECOND INSTALL HUB (OPTION 1 PASTE-TO-AI -> OPTION 2 NPX -> OPTION 3 MANUAL) */}
        <section id="install" className="section-band">
          <div className="site-container">
            <div className="max-w-3xl">
              <p className="eyebrow-label">{t.installSection.eyebrow}</p>
              <h2 className="mt-2.5" style={{ fontSize: 'var(--step-3)' }}>
                {t.installSection.heading}
              </h2>
              <p className="mt-3 text-base" style={{ color: 'var(--ink-2)' }}>
                {t.installSection.subhead}
              </p>
            </div>

            <div className="mt-8">
              <InstallTabs labels={t.installSection} />
            </div>
          </div>
        </section>

        {/* 4. HOW IT WORKS (4 TRANSPARENT STEPS) + GEO CITABLE OVERVIEW */}
        <section className="section-band" style={{ backgroundColor: 'var(--surface)' }}>
          <div className="site-container">
            <div className="max-w-3xl">
              <h2 style={{ fontSize: 'var(--step-3)' }}>{t.definition.heading}</h2>
              <p className="mt-2 text-sm font-medium" style={{ color: 'var(--accent-text)' }}>
                {t.definition.howItWorksHeading}
              </p>
            </div>

            <ol className="mt-7 grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {t.definition.howItWorksSteps.map((step) => (
                <li
                  key={step.step}
                  className="min-w-0 rounded-[8px] border p-5"
                  style={{ borderColor: 'var(--line)', backgroundColor: 'var(--paper)' }}
                >
                  <span
                    className="font-mono-tech text-xs font-semibold tabular-nums"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    {step.step}
                  </span>
                  <h3 className="mt-2 text-base font-semibold" style={{ color: 'var(--ink)' }}>
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-10 grid min-w-0 gap-10 border-t pt-10 lg:grid-cols-12" style={{ borderColor: 'var(--line)' }}>
              <div className="min-w-0 lg:col-span-7">
                <p
                  className="text-base leading-relaxed"
                  style={{ color: 'var(--ink-2)', maxWidth: '66ch' }}
                >
                  {t.definition.passage}
                </p>
              </div>

              <div className="min-w-0 lg:col-span-5">
                <dl
                  className="grid grid-cols-2 divide-y rounded-[8px] border"
                  style={{ borderColor: 'var(--line)', backgroundColor: 'var(--paper)' }}
                >
                  {t.definition.specs.map((spec, idx) => (
                    <div
                      key={spec.label}
                      className={`p-5 ${idx % 2 === 1 ? 'border-s' : ''}`}
                      style={{ borderColor: 'var(--line)' }}
                    >
                      <dt
                        className="font-mono-tech text-xl font-semibold tabular-nums sm:text-2xl"
                        style={{ color: 'var(--ink)' }}
                      >
                        {spec.value}
                      </dt>
                      <dd
                        className="mt-1 text-sm font-semibold"
                        style={{ color: 'var(--accent-text)' }}
                      >
                        {spec.label}
                      </dd>
                      <dd className="mt-1 text-xs" style={{ color: 'var(--ink-2)' }}>
                        {spec.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* 5. INTERACTIVE PHONE CHECKER & PROMPT BUILDER + SERVER-RENDERED OEM MATRIX */}
        <section id="oems" className="section-band">
          <div className="site-container">
            <div className="max-w-3xl">
              <h2 style={{ fontSize: 'var(--step-3)' }}>{t.simulator.heading}</h2>
              <p className="mt-3 text-base" style={{ color: 'var(--ink-2)' }}>
                {t.simulator.subhead}
              </p>
            </div>

            <div className="mt-8">
              <OemSimulator
                locale={locale}
                simulator={t.simulator}
                statusLabels={t.statusLabels}
                oemsCopy={t.oems}
              />
            </div>

            {/* Always server-rendered OEM comparison table for crawlers & quick scan */}
            <div className="mt-12">
              <h3 className="text-xl font-semibold" style={{ color: 'var(--ink)' }}>
                {t.oemTable.heading}
              </h3>
              <div className="surface-panel mt-4 w-full max-w-full overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-start text-sm">
                  <thead>
                    <tr
                      className="border-b text-xs uppercase tracking-wider"
                      style={{
                        backgroundColor: 'var(--paper-2)',
                        borderColor: 'var(--line)',
                        color: 'var(--ink-3)',
                      }}
                    >
                      <th className="px-4 py-3 text-start font-semibold">{t.oemTable.colOem}</th>
                      <th className="px-4 py-3 text-start font-semibold">{t.oemTable.colOs}</th>
                      <th className="px-4 py-3 text-start font-semibold">{t.oemTable.colStatus}</th>
                      <th className="px-4 py-3 text-start font-semibold">{t.oemTable.colClone}</th>
                      <th className="px-4 py-3 text-start font-semibold">{t.oemTable.colAa}</th>
                      <th className="px-4 py-3 text-end font-semibold">{t.oemTable.colGuide}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
                    {SIMULATOR_OEM_ORDER.map((id) => {
                      const spec = OEM_SPECS[id];
                      const badge =
                        spec.status === 'verified'
                          ? 'status-verified'
                          : spec.status === 'beta'
                          ? 'status-beta'
                          : spec.status === 'fallback'
                          ? 'status-fallback'
                          : 'status-unsupported';
                      return (
                        <tr key={id} style={{ borderColor: 'var(--line)' }}>
                          <td className="px-4 py-3.5 font-semibold" style={{ color: 'var(--ink)' }}>
                            {spec.brandLabel}
                          </td>
                          <td className="px-4 py-3.5" style={{ color: 'var(--ink-2)' }}>
                            {spec.osLabel}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={`status-pill ${badge}`}>
                              {t.statusLabels[spec.status]}
                            </span>
                          </td>
                          <td
                            className="px-4 py-3.5 font-mono-tech text-xs"
                            style={{ color: 'var(--ink-2)' }}
                          >
                            {spec.clonedAppFeature}
                          </td>
                          <td className="px-4 py-3.5 text-xs" style={{ color: 'var(--ink-2)' }}>
                            {t.oemTable.aaValues[spec.androidAutoSystemStub]}
                          </td>
                          <td className="px-4 py-3.5 text-end">
                            {spec.slug ? (
                              <Link
                                href={oemPath(locale, spec.slug)}
                                className="inline-flex min-h-[44px] items-center gap-1 font-medium underline underline-offset-4"
                                style={{ color: 'var(--accent-text)' }}
                              >
                                <span>{t.oemTable.readGuide}</span>
                                <ArrowRight
                                  className="h-3.5 w-3.5 rtl:rotate-180"
                                  strokeWidth={1.75}
                                  aria-hidden="true"
                                />
                              </Link>
                            ) : (
                              <span
                                className="text-xs font-medium"
                                style={{ color: 'var(--danger-text)' }}
                              >
                                {t.oemTable.unsupportedLabel}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 6. SAFETY CONTRACT & GLOBAL APP ECOSYSTEM */}
        <section id="safety" className="section-band" style={{ backgroundColor: 'var(--surface)' }}>
          <div className="site-container">
            <div className="grid min-w-0 gap-10 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-5">
                <p className="eyebrow-label">{t.safetySection.eyebrow}</p>
                <h2 className="mt-2.5" style={{ fontSize: 'var(--step-3)' }}>
                  {t.safetySection.heading}
                </h2>
                <p className="mt-4 text-base" style={{ color: 'var(--ink-2)' }}>
                  {t.safetySection.subhead}
                </p>
              </div>

              <ol
                className="min-w-0 divide-y border-t border-b lg:col-span-7"
                style={{ borderColor: 'var(--line)' }}
              >
                {t.safetySection.steps.map((step) => (
                  <li
                    key={step.number}
                    className="grid grid-cols-12 gap-4 py-5"
                    style={{ borderColor: 'var(--line)' }}
                  >
                    <span
                      className="col-span-2 font-mono-tech text-sm font-semibold tabular-nums sm:col-span-1"
                      style={{ color: 'var(--accent-text)' }}
                    >
                      {step.number}
                    </span>
                    <div className="col-span-10 sm:col-span-11">
                      <h3 className="text-base font-semibold" style={{ color: 'var(--ink)' }}>
                        {step.title}
                      </h3>
                      <p
                        className="mt-1.5 text-sm leading-relaxed"
                        style={{ color: 'var(--ink-2)' }}
                      >
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="surface-panel mt-12 p-6 sm:p-8">
              <div className="max-w-2xl">
                <h3 className="text-xl font-semibold" style={{ color: 'var(--ink)' }}>
                  {t.safetySection.ecosystemHeading}
                </h3>
                <p className="mt-2 text-sm" style={{ color: 'var(--ink-2)' }}>
                  {t.safetySection.ecosystemSubhead}
                </p>
              </div>

              <div className="mt-6 grid gap-6 md:grid-cols-3">
                {[
                  {
                    label: t.safetySection.bankingLabel,
                    items: CORE_ECOSYSTEM.bankingAndPayments,
                  },
                  {
                    label: t.safetySection.globalMessagingLabel,
                    items: CORE_ECOSYSTEM.globalMessaging,
                  },
                  {
                    label: t.safetySection.wearablesLabel,
                    items: CORE_ECOSYSTEM.wearablesAndEv,
                  },
                ].map((group) => (
                  <div
                    key={group.label}
                    className="rounded-[6px] border p-4"
                    style={{ borderColor: 'var(--line)', backgroundColor: 'var(--paper)' }}
                  >
                    <p
                      className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--ink)' }}
                    >
                      <CheckCircle2
                        className="h-4 w-4 shrink-0"
                        strokeWidth={1.75}
                        style={{ color: 'var(--accent-text)' }}
                        aria-hidden="true"
                      />
                      <span>{group.label}</span>
                    </p>
                    <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                      {group.items.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. 7 UNIVERSAL CAPABILITIES: Lead Pair + Hairline Definition Rows */}
        <section id="modules" className="section-band">
          <div className="site-container">
            <div className="max-w-3xl">
              <h2 style={{ fontSize: 'var(--step-3)' }}>{t.modulesSection.heading}</h2>
              <p className="mt-3 text-base" style={{ color: 'var(--ink-2)' }}>
                {t.modulesSection.subhead}
              </p>
            </div>

            <div className="mt-9 grid gap-6 lg:grid-cols-2">
              {[leadM3, leadM6].map((mod) => (
                <article
                  key={mod.code}
                  className="rounded-[8px] border p-6"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="font-mono-tech text-xs font-semibold"
                      style={{ color: 'var(--accent-text)' }}
                    >
                      {mod.code} · {t.modulesSection.featuredTag}
                    </span>
                  </div>
                  <h3 className="mt-3 text-xl font-semibold" style={{ color: 'var(--ink)' }}>
                    {mod.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                    {mod.summary}
                  </p>
                  <p
                    className="mt-4 inline-block rounded-[4px] border px-2.5 py-1 font-mono-tech text-xs"
                    style={{
                      backgroundColor: 'var(--paper)',
                      borderColor: 'var(--line)',
                      color: 'var(--ink)',
                    }}
                    dir="ltr"
                  >
                    {mod.flags}
                  </p>
                </article>
              ))}
            </div>

            <dl
              className="mt-8 divide-y border-t border-b"
              style={{ borderColor: 'var(--line)' }}
            >
              {otherModules.map((mod) => (
                <div
                  key={mod.code}
                  className="grid gap-3 py-5 md:grid-cols-12 md:items-baseline"
                  style={{ borderColor: 'var(--line)' }}
                >
                  <dt className="flex items-baseline gap-3 md:col-span-4">
                    <span
                      className="font-mono-tech text-xs font-semibold tabular-nums"
                      style={{ color: 'var(--accent-text)' }}
                    >
                      {mod.code}
                    </span>
                    <span className="text-base font-semibold" style={{ color: 'var(--ink)' }}>
                      {mod.title}
                    </span>
                  </dt>
                  <dd
                    className="text-sm leading-relaxed md:col-span-5"
                    style={{ color: 'var(--ink-2)' }}
                  >
                    {mod.summary}
                  </dd>
                  <dd className="md:col-span-3 md:text-end">
                    <code
                      className="inline-block rounded-[4px] border px-2 py-0.5 text-xs"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--line)',
                        color: 'var(--ink-2)',
                      }}
                      dir="ltr"
                    >
                      {mod.flags}
                    </code>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 8. STRUCTURED KNOWLEDGE Q&A (OPEN SEMANTIC HTML FOR CRAWLERS & READERS) */}
        <section id="faq" className="section-band" style={{ backgroundColor: 'var(--surface)' }}>
          <div className="site-container">
            <div className="max-w-3xl">
              <h2 style={{ fontSize: 'var(--step-3)' }}>{t.faqSection.heading}</h2>
              <p className="mt-3 text-base" style={{ color: 'var(--ink-2)' }}>
                {t.faqSection.subhead}
              </p>
            </div>

            <div className="mt-9 grid gap-6 md:grid-cols-2">
              {t.faqSection.items.map((item) => (
                <article key={item.question} className="surface-panel p-6">
                  <h3
                    className="text-lg font-semibold leading-snug"
                    style={{ color: 'var(--ink)' }}
                  >
                    {item.question}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                    {item.answer}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
        {/* 9. OPEN-SOURCE SUPPORT: GITHUB STAR CALLOUT */}
        <section id="support" className="section-band">
          <div className="site-container">
            <div
              className="surface-panel flex min-w-0 flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between"
              style={{ borderColor: 'var(--accent-border)', backgroundColor: 'var(--surface)' }}
            >
              <div className="flex min-w-0 items-start gap-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-border)',
                    color: 'var(--accent-text)',
                  }}
                >
                  <Star className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div className="min-w-0 max-w-2xl">
                  <h2 className="text-xl font-semibold sm:text-2xl" style={{ color: 'var(--ink)' }}>
                    {t.starSection.heading}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--ink-2)' }}>
                    {t.starSection.body}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <Star className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{t.starSection.primaryCta}</span>
                </a>
                <a
                  href={`${REPO_URL}/issues`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  {t.starSection.secondaryCta}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter locale={locale} footer={t.footer} starLabel={t.starSection.primaryCta} />
    </>
  );
}
