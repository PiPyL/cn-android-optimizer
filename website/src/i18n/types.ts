import type { OemStatus, SimulatorOemId } from '@/data/oems';

export interface OemLocaleCopy {
  summary: string;
  adbPrereq: string;
  androidAutoNote: string;
  hardLimits: string[];
  uiChecklist: string[];
  redZoneNote: string;
}

export interface PromptExample {
  id: string;
  category: string;
  prompt: string;
}

export interface ModuleItem {
  code: string;
  title: string;
  summary: string;
  flags: string;
}

export interface SafetyStep {
  number: string;
  title: string;
  detail: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface LocaleDictionary {
  meta: {
    title: string;
    description: string;
    ogSubtitle: string;
  };
  nav: {
    prompts: string;
    install: string;
    oems: string;
    safety: string;
    faq: string;
    github: string;
    starShort: string;
    starAria: string;
    languageLabel: string;
    menuLabel: string;
  };
  statusLabels: Record<OemStatus, string>;
  hero: {
    eyebrow: string;
    headline: string;
    subhead: string;
    primaryCta: string;
    secondaryCta: string;
    chatCardHeader: string;
    chatCardBadge: string;
    userSaysLabel: string;
    userSaysQuote: string;
    specRows: Array<{ step: string; label: string; value: string; status: string }>;
    specFooter: string;
  };
  pageActions: {
    groupLabel: string;
    copyMarkdown: string;
    viewMarkdown: string;
    copyUrl: string;
    openInAi: string;
    desktopOnlyNote: string;
    openAntigravity: string;
    openClaudeDesktop: string;
    openCursorDesktop: string;
    openCodexDesktop: string;
    copyAgentPrompt: string;
    share: string;
    copiedMarkdown: string;
    copiedUrl: string;
    copiedAgentPrompt: string;
    openingDesktopHint: string;
    copyFailed: string;
    manualCopyLabel: string;
  };
  promptsSection: {
    heading: string;
    subhead: string;
    copyPrompt: string;
    copiedPrompt: string;
    items: PromptExample[];
  };
  installSection: {
    eyebrow: string;
    heading: string;
    subhead: string;
    option1Badge: string;
    option1Title: string;
    option1Desc: string;
    option1Button: string;
    option1Copied: string;
    option2Badge: string;
    option2Title: string;
    option2Desc: string;
    option2Button: string;
    option2Copied: string;
    option3Toggle: string;
    option3Desc: string;
    zipWarningTitle: string;
    zipWarningBody: string;
    unixTab: string;
    windowsTab: string;
    copySnippet: string;
    copiedSnippet: string;
    prereqHeading: string;
    autoAdbNote: string;
    onDeviceNote: string;
  };
  definition: {
    heading: string;
    passage: string;
    howItWorksHeading: string;
    howItWorksSteps: Array<{ step: string; title: string; detail: string }>;
    specs: Array<{ value: string; label: string; detail: string }>;
  };
  simulator: {
    eyebrow: string;
    heading: string;
    subhead: string;
    selectOemLabel: string;
    workflowLabel: string;
    workflowAi: string;
    workflowNoPc: string;
    workflowCli: string;
    cliPlatformUnix: string;
    cliPlatformWindows: string;
    issuesLabel: string;
    issues: Record<
      'notifications' | 'voice' | 'batteryAds' | 'playLinks' | 'localeFonts' | 'gps' | 'wirelessAdb' | 'noCable',
      string
    >;
    aiPromptHeading: string;
    aiPromptTemplate: string;
    aiPromptWirelessNote: string;
    aiPromptNoCableNote: string;
    copyPrompt: string;
    copiedPrompt: string;
    modeLabel: string;
    flagsLabel: string;
    modes: Record<'focused' | 'balanced' | 'notifications' | 'battery' | 'voice' | 'all', string>;
    flagLabels: Record<
      | 'fixVoice'
      | 'fixPlayLinks'
      | 'fixGps'
      | 'grantMoreLocale2'
      | 'debloatSafe'
      | 'oemTweaks',
      string
    >;
    adbPrereqHeading: string;
    clonedAppHeading: string;
    androidAutoHeading: string;
    hardLimitsHeading: string;
    redZoneHeading: string;
    commandsHeading: string;
    noPcHeading: string;
    unsupportedHeading: string;
    copyCommand: string;
    copiedCommand: string;
    openFullGuide: string;
  };
  oemTable: {
    heading: string;
    colOem: string;
    colOs: string;
    colStatus: string;
    colClone: string;
    colAa: string;
    colGuide: string;
    aaValues: Record<'present' | 'varies' | 'missing' | 'unsupported', string>;
    readGuide: string;
    unsupportedLabel: string;
  };
  modulesSection: {
    heading: string;
    subhead: string;
    featuredTag: string;
    items: ModuleItem[];
  };
  safetySection: {
    eyebrow: string;
    heading: string;
    subhead: string;
    steps: SafetyStep[];
    ecosystemHeading: string;
    ecosystemSubhead: string;
    bankingLabel: string;
    globalMessagingLabel: string;
    wearablesLabel: string;
  };
  faqSection: {
    heading: string;
    subhead: string;
    items: FaqItem[];
  };
  starSection: {
    heading: string;
    body: string;
    oemCompactBody: string;
    primaryCta: string;
    secondaryCta: string;
  };
  quickInstall: {
    dialogTitle: string;
    copiedBadge: string;
    readyBadge: string;
    subtitle: string;
    tabAi: string;
    tabNpx: string;
    copyAgain: string;
    copiedConfirm: string;
    copyFailed: string;
    githubNote: string;
    openGithubCta: string;
    viewFullGuide: string;
    closeLabel: string;
    postCopyNudge: string;
    postCopyStarLink: string;
  };
  oemPage: {
    breadcrumbHome: string;
    breadcrumbOems: string;
    titleTemplate: string;
    descriptionTemplate: string;
    verifiedSdkLabel: string;
    clonedFeatureLabel: string;
    adbPrereqTitle: string;
    hardLimitsTitle: string;
    redZoneTitle: string;
    redZoneSubtitle: string;
    safeTweaksTitle: string;
    safeTweaksColKey: string;
    safeTweaksColSafe: string;
    safeTweaksColRollback: string;
    safeTweaksColEffect: string;
    debloatTitle: string;
    debloatNote: string;
    cliTitle: string;
    uiChecklistTitle: string;
    exitGateTitle: string;
    exitGateBody: string;
    otherOemsTitle: string;
    backHome: string;
  };
  oems: Record<SimulatorOemId, OemLocaleCopy>;
  footer: {
    tagline: string;
    metaLine: string;
    oemGuidesHeading: string;
    surfacesHeading: string;
    languagesHeading: string;
    mdTwinLabel: string;
  };
}
