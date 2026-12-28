import {
  ADB_PREREQ_COMMANDS,
  AGENT_INSTALL_TARGETS,
  AI_INSTALL_PROMPT,
  NPX_INSTALL_COMMAND,
  buildInstallSnippet,
} from '@/data/installers';
import { CORE_ECOSYSTEM, OEM_SPECS, SIMULATOR_OEM_ORDER } from '@/data/oems';
import { getDictionary } from '@/i18n';
import {
  HREFLANG_MAP,
  LAST_VERIFIED,
  LOCALE_NATIVE_NAME,
  LOCALE_ORDER,
  OEM_SLUGS,
  REPO_URL,
  SITE_NAME,
  VERSION,
  landingMarkdownUrl,
  landingUrl,
  oemMarkdownUrl,
  oemUrl,
  type Locale,
  type OemSlug,
} from '@/lib/site';

export function formatOemTitle(template: string, brand: string, os: string): string {
  return template.replace('{brand}', brand).replace('{os}', os);
}

export function renderLandingMarkdown(locale: Locale): string {
  const t = getDictionary(locale);
  const canonical = landingUrl(locale);
  const lines: string[] = [
    `# ${t.hero.headline}`,
    '',
    `Source: ${canonical}`,
    `Updated: ${LAST_VERIFIED}`,
    `Version: ${VERSION}`,
    `Language: ${HREFLANG_MAP[locale]}`,
    `Repository: ${REPO_URL}`,
    '',
    `> ${t.hero.subhead}`,
    '',
    `## ${t.promptsSection.heading}`,
    '',
    t.promptsSection.subhead,
    '',
    ...t.promptsSection.items.map((item) => `- **${item.category}:** "${item.prompt}"`),
    '',
    `## ${t.installSection.heading}`,
    '',
    t.installSection.subhead,
    '',
    `### ${t.installSection.option1Badge}: ${t.installSection.option1Title}`,
    '',
    t.installSection.option1Desc,
    '',
    `> ${AI_INSTALL_PROMPT}`,
    '',
    `### ${t.installSection.option2Badge}: ${t.installSection.option2Title}`,
    '',
    '```bash',
    NPX_INSTALL_COMMAND,
    '```',
    '',
    `### ${t.installSection.prereqHeading}`,
    '',
    t.installSection.autoAdbNote,
    '',
    t.installSection.onDeviceNote,
    '',
    `**${t.installSection.zipWarningTitle}** ${t.installSection.zipWarningBody}`,
    '',
    '```bash',
    '# Manual clone example (Antigravity / macOS & Linux)',
    buildInstallSnippet(AGENT_INSTALL_TARGETS[0], 'unix'),
    '',
    '# Optional manual ADB installation',
    `# macOS: ${ADB_PREREQ_COMMANDS.macos}`,
    `# Windows: ${ADB_PREREQ_COMMANDS.windows}`,
    `# Ubuntu / Debian: ${ADB_PREREQ_COMMANDS.linux}`,
    '```',
    '',
    `## ${t.definition.heading}`,
    '',
    ...t.definition.howItWorksSteps.map((s) => `${s.step}. **${s.title}:** ${s.detail}`),
    '',
    t.definition.passage,
    '',
    ...t.definition.specs.map((s) => `- **${s.value}** (${s.label}): ${s.detail}`),
    '',
    `## ${t.oemTable.heading}`,
    '',
    `| ${t.oemTable.colOem} | ${t.oemTable.colOs} | ${t.oemTable.colStatus} | ${t.oemTable.colClone} | ${t.oemTable.colAa} | ${t.oemTable.colGuide} |`,
    '| --- | --- | --- | --- | --- | --- |',
    ...SIMULATOR_OEM_ORDER.map((id) => {
      const spec = OEM_SPECS[id];
      const guideCell = spec.slug
        ? `[${t.oemTable.readGuide}](${oemMarkdownUrl(locale, spec.slug)})`
        : t.oemTable.unsupportedLabel;
      return `| ${spec.brandLabel} | ${spec.osLabel} | ${t.statusLabels[spec.status]} | ${spec.clonedAppFeature} | ${t.oemTable.aaValues[spec.androidAutoSystemStub]} | ${guideCell} |`;
    }),
    '',
    `## ${t.safetySection.heading}`,
    '',
    ...t.safetySection.steps.map((s) => `${s.number}. **${s.title}**: ${s.detail}`),
    '',
    `### ${t.safetySection.ecosystemHeading}`,
    '',
    `- **${t.safetySection.bankingLabel}:** ${CORE_ECOSYSTEM.bankingAndPayments.join(', ')}`,
    `- **${t.safetySection.globalMessagingLabel}:** ${CORE_ECOSYSTEM.globalMessaging.join(', ')}`,
    `- **${t.safetySection.wearablesLabel}:** ${CORE_ECOSYSTEM.wearablesAndEv.join(', ')}`,
    '',
    `## ${t.modulesSection.heading}`,
    '',
    ...t.modulesSection.items.flatMap((m) => [
      `### ${m.code}: ${m.title}`,
      '',
      m.summary,
      '',
      `Flags: \`${m.flags}\``,
      '',
    ]),
    `## ${t.faqSection.heading}`,
    '',
    ...t.faqSection.items.flatMap((f) => [`### ${f.question}`, '', f.answer, '']),
    `## ${t.starSection.heading}`,
    '',
    t.starSection.body,
    '',
    `- [${t.starSection.primaryCta}](${REPO_URL})`,
    `- [${t.starSection.secondaryCta}](${REPO_URL}/issues)`,
  ];
  return `${lines.join('\n').trim()}\n`;
}

export function renderOemMarkdown(locale: Locale, slug: OemSlug): string {
  const t = getDictionary(locale);
  const spec = OEM_SPECS[slug];
  const copy = t.oems[slug];
  const title = formatOemTitle(t.oemPage.titleTemplate, spec.brandLabel, spec.osLabel);
  const canonical = oemUrl(locale, slug);

  const lines: string[] = [
    `# ${title}`,
    '',
    `Source: ${canonical}`,
    `Updated: ${LAST_VERIFIED}`,
    `Version: ${VERSION}`,
    `Language: ${HREFLANG_MAP[locale]}`,
    `Status: ${t.statusLabels[spec.status]}`,
    '',
    `> ${copy.summary}`,
    '',
    `- **${t.oemPage.verifiedSdkLabel}:** Android SDK ${spec.verifiedSdkMax ?? 'N/A'}`,
    `- **${t.oemPage.clonedFeatureLabel}:** ${spec.clonedAppFeature}`,
    `- **${t.simulator.androidAutoHeading}:** ${copy.androidAutoNote}`,
    '',
    `## ${t.oemPage.adbPrereqTitle}`,
    '',
    copy.adbPrereq,
    '',
    `## ${t.oemPage.hardLimitsTitle}`,
    '',
    ...copy.hardLimits.map((item) => `- ${item}`),
    '',
    `## ${t.oemPage.redZoneTitle}`,
    '',
    copy.redZoneNote,
    '',
    ...spec.redZonePackages.map((pkg) => `- \`${pkg}\``),
    '',
  ];

  if (spec.safeOemTweaks.length > 0) {
    lines.push(
      `## ${t.oemPage.safeTweaksTitle}`,
      '',
      `| ${t.oemPage.safeTweaksColKey} | ${t.oemPage.safeTweaksColSafe} | ${t.oemPage.safeTweaksColRollback} | ${t.oemPage.safeTweaksColEffect} |`,
      '| --- | --- | --- | --- |',
      ...spec.safeOemTweaks.map(
        (tw) =>
          `| \`${tw.namespace}.${tw.key}\` | \`${tw.safeValue}\` | \`${tw.defaultValue}\` | ${tw.effect} |`
      ),
      ''
    );
  }

  if (spec.safeDebloatCandidates.length > 0) {
    lines.push(
      `## ${t.oemPage.debloatTitle}`,
      '',
      t.oemPage.debloatNote,
      '',
      ...spec.safeDebloatCandidates.map((pkg) => `- \`${pkg}\``),
      ''
    );
  }

  lines.push(
    `## ${t.oemPage.cliTitle}`,
    '',
    '```bash',
    '# Optional Android 11+ Wireless Debugging (trusted Wi-Fi): adb pair <ip>:<pair-port> <pairing-code> && adb connect <ip>:<port>',
    'python3 scripts/probe.py --out work/probe.json --redact-serial',
    `python3 scripts/generate_plan.py --probe work/probe.json --mode focused --fix-play-links --out-dir backup/`,
    '# After review and approval only: backup/apply_optimization.sh',
    '# Windows PowerShell: python backup\\run_plan.py apply',
    '# Optional: backup/rollback.sh',
    '```',
    '',
    `## ${t.oemPage.uiChecklistTitle}`,
    '',
    ...copy.uiChecklist.map((step, i) => `${i + 1}. ${step}`),
    '',
    `## ${t.oemPage.exitGateTitle}`,
    '',
    t.oemPage.exitGateBody,
    '',
    `## ${t.starSection.heading}`,
    '',
    t.starSection.oemCompactBody,
    '',
    `- [${t.starSection.primaryCta}](${REPO_URL})`,
    ''
  );

  return `${lines.join('\n').trim()}\n`;
}

export function renderLlmsTxt(): string {
  const lines: string[] = [
    `# ${SITE_NAME}`,
    '',
    `> Open-source cross-agent skill (MIT, v${VERSION}) that turns any AI agent into a safe technician for imported Chinese Android phones worldwide (OriginOS, ColorOS, HyperOS, MagicOS, Generic AOSP). Installs in 10 seconds by pasting one sentence to your AI, works over USB cable or Android 11+ Wireless Debugging (adb pair and adb connect on trusted Wi-Fi, with hardware ro.serialno binding so verify and rollback survive post-reboot port changes) or phone-only checklists, with zero root, journal-based rollback for recorded settings, and a reminder to disable both USB and wireless debugging before banking/eID checks.`,
    '',
    '## Multilingual Overview Guides',
    '',
    ...LOCALE_ORDER.map((loc) => {
      const d = getDictionary(loc);
      return `- [${LOCALE_NATIVE_NAME[loc]} (${HREFLANG_MAP[loc]})](${landingMarkdownUrl(loc)}): ${d.meta.description}`;
    }),
    '',
    '## OEM Technical Profiles (English)',
    '',
    ...OEM_SLUGS.map((slug) => {
      const spec = OEM_SPECS[slug];
      const copy = getDictionary('en').oems[slug];
      return `- [${spec.brandLabel} (${spec.osLabel})](${oemMarkdownUrl('en', slug)}): ${copy.summary}`;
    }),
    '',
    '## OEM Technical Profiles (Vietnamese / Tiếng Việt)',
    '',
    ...OEM_SLUGS.map((slug) => {
      const spec = OEM_SPECS[slug];
      const copy = getDictionary('vi').oems[slug];
      return `- [${spec.brandLabel} (${spec.osLabel}) - VI](${oemMarkdownUrl('vi', slug)}): ${copy.summary}`;
    }),
    '',
    '## Optional',
    '',
    ...LOCALE_ORDER.filter((l) => l !== 'en' && l !== 'vi').flatMap((loc) =>
      OEM_SLUGS.map((slug) => {
        const spec = OEM_SPECS[slug];
        return `- [${spec.brandLabel} (${HREFLANG_MAP[loc]})](${oemMarkdownUrl(loc, slug)}): Localized OEM guide for ${spec.osLabel}`;
      })
    ),
    `- [Source Repository (GitHub)](${REPO_URL}): Official MIT skill source code, SKILL.md, Python stdlib scripts, and automated CI tests`,
    '',
  ];
  return `${lines.join('\n').trim()}\n`;
}

export function renderLlmsFullTxt(): string {
  const sections: string[] = [
    `# ${SITE_NAME} (Full Documentation Corpus)`,
    '',
    `Version: ${VERSION} | Last Verified: ${LAST_VERIFIED} | Repository: ${REPO_URL}`,
    '',
    renderLandingMarkdown('en'),
    '---',
    '',
    renderLandingMarkdown('vi'),
    ...OEM_SLUGS.flatMap((slug) => ['---', '', renderOemMarkdown('en', slug)]),
  ];
  return `${sections.join('\n').trim()}\n`;
}
