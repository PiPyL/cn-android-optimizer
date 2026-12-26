import Link from 'next/link';
import { AlertTriangle, ArrowLeft, ArrowRight, ShieldCheck, Star } from 'lucide-react';
import { OEM_SPECS } from '@/data/oems';
import { getDictionary } from '@/i18n';
import { formatOemTitle } from '@/lib/markdown';
import {
  LAST_VERIFIED,
  OEM_SLUGS,
  REPO_URL,
  SITE_NAME,
  SITE_URL,
  landingPath,
  landingUrl,
  oemMarkdownPath,
  oemMarkdownUrl,
  oemPath,
  oemUrl,
  type Locale,
  type OemSlug,
} from '@/lib/site';
import { JsonLd } from './JsonLd';
import { PageActions } from './PageActions';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

interface OemGuideViewProps {
  locale: Locale;
  slug: OemSlug;
}

export function OemGuideView({ locale, slug }: OemGuideViewProps) {
  const t = getDictionary(locale);
  const spec = OEM_SPECS[slug];
  const copy = t.oems[slug];
  const pageTitle = formatOemTitle(t.oemPage.titleTemplate, spec.brandLabel, spec.osLabel);
  const pageDesc = formatOemTitle(t.oemPage.descriptionTemplate, spec.brandLabel, spec.osLabel);

  const canonical = oemUrl(locale, slug);
  const mdUrl = oemMarkdownUrl(locale, slug);
  const mdPath = oemMarkdownPath(locale, slug);

  const badgeClass =
    spec.status === 'verified'
      ? 'status-verified'
      : spec.status === 'beta'
      ? 'status-beta'
      : 'status-fallback';

  const cliBlock = [
    `# 1. Read-only device probe (${spec.osFamilyId})`,
    'python3 scripts/probe.py --out work/probe.json --redact-serial',
    '',
    '# 2. Generate dry-run plan + private session',
    `python3 scripts/generate_plan.py --probe work/probe.json --mode focused --fix-play-links --out-dir backup/`,
    '',
    '# 3. Apply and verify read-back (macOS/Linux or Windows PowerShell)',
    '# After review and approval only: backup/apply_optimization.sh',
    '# Windows: python backup\\run_plan.py apply',
    '',
    '# 4. Restore recorded settings if needed',
    '# Optional: backup/rollback.sh',
  ].join('\n');

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: pageTitle,
    description: pageDesc,
    dateModified: LAST_VERIFIED,
    inLanguage: locale === 'zh' ? 'zh-Hans' : locale,
    url: canonical,
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: t.oemPage.breadcrumbHome,
        item: landingUrl(locale),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: t.oemPage.breadcrumbOems,
        item: `${landingUrl(locale)}#oems`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: spec.brandLabel,
        item: canonical,
      },
    ],
  };

  return (
    <>
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />

      <SiteHeader locale={locale} nav={t.nav} currentOemSlug={slug} starLabel={t.starSection.primaryCta} />

      <main className="py-10 sm:py-14">
        <div className="site-container">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--ink-3)' }}>
            <Link
              href={landingPath(locale)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center hover:underline"
              style={{ color: 'var(--ink-2)' }}
            >
              {t.oemPage.breadcrumbHome}
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`${landingPath(locale)}#oems`}
              className="inline-flex min-h-[44px] min-w-[44px] items-center hover:underline"
              style={{ color: 'var(--ink-2)' }}
            >
              {t.oemPage.breadcrumbOems}
            </Link>
            <span aria-hidden="true">/</span>
            <span style={{ color: 'var(--ink)' }}>{spec.brandLabel}</span>
          </nav>

          <div className="mt-6 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`status-pill ${badgeClass}`}>
                {t.statusLabels[spec.status]}
              </span>
              {spec.verifiedSdkMax && (
                <span className="font-mono-tech text-xs" style={{ color: 'var(--ink-3)' }}>
                  {t.oemPage.verifiedSdkLabel} {spec.verifiedSdkMax}
                </span>
              )}
              <span className="font-mono-tech text-xs" style={{ color: 'var(--ink-3)' }}>
                {t.oemPage.clonedFeatureLabel}: {spec.clonedAppFeature}
              </span>
            </div>

            <h1 className="mt-4" style={{ fontSize: 'var(--step-4)' }}>
              {pageTitle}
            </h1>
            <p className="mt-4 text-base sm:text-lg" style={{ color: 'var(--ink-2)', maxWidth: '64ch' }}>
              {copy.summary}
            </p>

            <PageActions
              title={pageTitle}
              canonicalUrl={canonical}
              markdownUrl={mdUrl}
              markdownPath={mdPath}
              labels={t.pageActions}
              includeGuideContext
            />
          </div>

          <div className="mt-10 grid min-w-0 gap-6 lg:grid-cols-12">
            <section className="surface-panel min-w-0 p-6 lg:col-span-6">
              <h2 className="text-xl font-semibold" style={{ color: 'var(--ink)' }}>
                {t.oemPage.adbPrereqTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                {copy.adbPrereq}
              </p>
              <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                <strong style={{ color: 'var(--ink)' }}>{t.simulator.androidAutoHeading}:</strong>{' '}
                {copy.androidAutoNote}
              </p>
            </section>

            <section
              className="min-w-0 rounded-[8px] border p-6 lg:col-span-6"
              style={{
                backgroundColor:
                  spec.androidAutoSystemStub === 'missing' ? 'var(--danger-soft)' : 'var(--warn-soft)',
                borderColor:
                  spec.androidAutoSystemStub === 'missing' ? 'var(--danger-border)' : 'var(--warn-border)',
              }}
            >
              <h2 className="flex items-center gap-2 text-xl font-semibold" style={{ color: 'var(--ink)' }}>
                <AlertTriangle className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{t.oemPage.hardLimitsTitle}</span>
              </h2>
              <ul className="mt-3 space-y-2 ps-5 text-sm leading-relaxed list-disc" style={{ color: 'var(--ink-2)' }}>
                {copy.hardLimits.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          <section className="surface-panel mt-8 p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-5 w-5 shrink-0"
                strokeWidth={1.75}
                style={{ color: 'var(--accent-text)' }}
                aria-hidden="true"
              />
              <h2 className="text-xl font-semibold" style={{ color: 'var(--ink)' }}>
                {t.oemPage.redZoneTitle}
              </h2>
            </div>
            <p className="mt-2 text-sm" style={{ color: 'var(--ink-2)' }}>
              {t.oemPage.redZoneSubtitle}
            </p>
            <p className="mt-2 text-sm font-medium" style={{ color: 'var(--ink)' }}>
              {copy.redZoneNote}
            </p>
            <div className="mt-4 flex flex-wrap gap-2" dir="ltr">
              {spec.redZonePackages.map((pkg) => (
                <code
                  key={pkg}
                  className="rounded-[4px] border px-2.5 py-1 text-xs"
                  style={{
                    backgroundColor: 'var(--paper)',
                    borderColor: 'var(--line)',
                    color: 'var(--ink)',
                  }}
                >
                  {pkg}
                </code>
              ))}
            </div>
          </section>

          {spec.safeOemTweaks.length > 0 && (
            <section className="mt-8">
              <h2 className="text-xl font-semibold" style={{ color: 'var(--ink)' }}>
                {t.oemPage.safeTweaksTitle}
              </h2>
              <div className="surface-panel mt-4 overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-start text-sm">
                  <thead>
                    <tr
                      className="border-b text-xs uppercase tracking-wider"
                      style={{
                        backgroundColor: 'var(--paper-2)',
                        borderColor: 'var(--line)',
                        color: 'var(--ink-3)',
                      }}
                    >
                      <th className="px-4 py-3 text-start font-semibold">{t.oemPage.safeTweaksColKey}</th>
                      <th className="px-4 py-3 text-start font-semibold">{t.oemPage.safeTweaksColSafe}</th>
                      <th className="px-4 py-3 text-start font-semibold">{t.oemPage.safeTweaksColRollback}</th>
                      <th className="px-4 py-3 text-start font-semibold">{t.oemPage.safeTweaksColEffect}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
                    {spec.safeOemTweaks.map((tw) => (
                      <tr key={tw.key} style={{ borderColor: 'var(--line)' }}>
                        <td className="px-4 py-3 font-mono-tech text-xs font-medium" dir="ltr" style={{ color: 'var(--ink)' }}>
                          {tw.namespace}.{tw.key}
                        </td>
                        <td className="px-4 py-3 font-mono-tech text-xs" style={{ color: 'var(--accent-text)' }}>
                          {tw.safeValue}
                        </td>
                        <td className="px-4 py-3 font-mono-tech text-xs" style={{ color: 'var(--ink-2)' }}>
                          {tw.defaultValue}
                        </td>
                        <td className="px-4 py-3 text-xs" style={{ color: 'var(--ink-2)' }}>
                          {tw.effect}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {spec.safeDebloatCandidates.length > 0 && (
            <section className="surface-tinted mt-8 p-6">
              <h2 className="text-lg font-semibold" style={{ color: 'var(--ink)' }}>
                {t.oemPage.debloatTitle}
              </h2>
              <p className="mt-2 text-sm" style={{ color: 'var(--ink-2)' }}>
                {t.oemPage.debloatNote}
              </p>
              <div className="mt-4 flex flex-wrap gap-2" dir="ltr">
                {spec.safeDebloatCandidates.map((pkg) => (
                  <code
                    key={pkg}
                    className="rounded-[4px] border px-2.5 py-1 text-xs"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--line)',
                      color: 'var(--ink-2)',
                    }}
                  >
                    {pkg}
                  </code>
                ))}
              </div>
            </section>
          )}

          <div className="mt-8 grid min-w-0 gap-6 lg:grid-cols-12">
            <section className="min-w-0 lg:col-span-6">
              <h2 className="text-xl font-semibold" style={{ color: 'var(--ink)' }}>
                {t.oemPage.cliTitle}
              </h2>
              <pre className="code-block mt-3 p-4" dir="ltr">
                <code>{cliBlock}</code>
              </pre>
            </section>

            <section className="surface-panel min-w-0 p-6 lg:col-span-6">
              <h2 className="text-xl font-semibold" style={{ color: 'var(--ink)' }}>
                {t.oemPage.uiChecklistTitle}
              </h2>
              <ol className="mt-4 space-y-2.5 ps-5 text-sm leading-relaxed list-decimal" style={{ color: 'var(--ink-2)' }}>
                {copy.uiChecklist.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          </div>

          <section
            className="mt-8 rounded-[8px] border p-6"
            style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent-border)' }}
          >
            <h2 className="text-lg font-semibold" style={{ color: 'var(--accent-text)' }}>
              {t.oemPage.exitGateTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
              {t.oemPage.exitGateBody}
            </p>
          </section>

          <section
            className="surface-panel mt-6 flex min-w-0 flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
            style={{ borderColor: 'var(--line-strong)' }}
          >
            <div className="flex min-w-0 items-start gap-3">
              <Star
                className="mt-0.5 h-5 w-5 shrink-0"
                strokeWidth={1.75}
                style={{ color: 'var(--accent-text)' }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h2 className="text-base font-semibold" style={{ color: 'var(--ink)' }}>
                  {t.starSection.heading}
                </h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--ink-2)' }}>
                  {t.starSection.oemCompactBody}
                </p>
              </div>
            </div>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary shrink-0"
            >
              <Star className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{t.starSection.primaryCta}</span>
            </a>
          </section>

          <section className="mt-12 border-t pt-8" style={{ borderColor: 'var(--line)' }}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-semibold" style={{ color: 'var(--ink)' }}>
                {t.oemPage.otherOemsTitle}
              </h2>
              <Link href={landingPath(locale)} className="btn-ghost !text-sm">
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" strokeWidth={1.75} aria-hidden="true" />
                <span>{t.oemPage.backHome}</span>
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {OEM_SLUGS.filter((s) => s !== slug).map((other) => (
                <Link
                  key={other}
                  href={oemPath(locale, other)}
                  className="surface-panel flex min-h-[72px] items-center justify-between gap-2 p-4 hover:border-[var(--ink)]"
                >
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                      {OEM_SPECS[other].brandLabel}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--ink-2)' }}>
                      {OEM_SPECS[other].osLabel}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" strokeWidth={1.75} style={{ color: 'var(--ink-3)' }} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter locale={locale} footer={t.footer} currentOemSlug={slug} starLabel={t.starSection.primaryCta} />
    </>
  );
}
