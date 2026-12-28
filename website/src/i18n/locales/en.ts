import type { LocaleDictionary } from '../types';

export const en: LocaleDictionary = {
  meta: {
    title: 'CN Android Optimizer: Fix Imported Chinese Phones by Chatting',
    description: "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. Read-only diagnosis. Review before applying.",
    ogSubtitle: 'Global non-root AI assistant skill for imported Chinese Android phones',
  },
  nav: {
    prompts: 'What to Ask',
    install: 'Install',
    oems: 'Phones',
    safety: 'Safety',
    faq: 'FAQ',
    github: 'GitHub',
    starShort: 'Star',
    starAria: 'Star cn-android-optimizer on GitHub',
    languageLabel: 'Language',
    menuLabel: 'Toggle navigation menu',
  },
  statusLabels: {
    verified: 'Verified',
    beta: 'Beta',
    fallback: 'Fallback',
    unsupported: 'Unsupported',
  },
  hero: {
    eyebrow: 'Open-Source AI Agent Skill',
    headline: 'Fix your imported Chinese Android phone just by chatting.',
    subhead:
      "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. Read-only diagnosis. Review before applying.",
    primaryCta: 'Install in 10 Seconds',
    secondaryCta: 'See Example Prompts',
    chatCardHeader: 'Plain-Language Chat to Verified Safe Action',
    chatCardBadge: "ADB · Read-only diagnosis",
    userSaysLabel: 'You simply tell your AI',
    userSaysQuote:
      '"My imported vivo phone delays WhatsApp and banking notifications and loses battery overnight. Help me fix it safely."',
    specRows: [
      {
        step: '01',
        label: 'Read-only health check',
        value: 'Inspects your phone first without changing a single setting',
        status: 'ZERO WRITES',
      },
      {
        step: '02',
        label: 'Plain-language approval',
        value: 'Shows exactly what needs fixing and waits for your OK',
        status: 'YOU DECIDE',
      },
      {
        step: '03',
        label: "Recorded changes",
        value: "Checks original settings and reads them back after restoration.",
        status: "LOG",
      },
      {
        step: '04',
        label: 'Banking & Digital-ID exit',
        value: "Turn off debugging and restore security options before testing banking apps.",
        status: 'SAFE EXIT',
      },
    ],
    specFooter: 'Works with a USB cable, Android 11+ Wireless Debugging on trusted Wi-Fi (AI offers to set up ADB for you), or completely cable-free in No-PC UI Mode.',
  },
  pageActions: {
    groupLabel: 'Page and desktop AI actions',
    copyMarkdown: 'Copy Markdown',
    viewMarkdown: 'View .md',
    copyUrl: 'Copy URL',
    openInAi: 'Open in Desktop AI',
    desktopOnlyNote:
      'Desktop AI apps only. Web chat (chatgpt.com, claude.ai, gemini.google.com) cannot install skills or run USB/ADB.',
    openAntigravity: 'Antigravity Desktop',
    openClaudeDesktop: 'Claude Desktop (Code)',
    openCursorDesktop: 'Cursor Desktop',
    openCodexDesktop: 'Codex / ChatGPT Desktop',
    copyAgentPrompt: 'Copy prompt for other desktop agents',
    share: 'Share',
    copiedMarkdown: 'Markdown copied to clipboard.',
    copiedUrl: 'Canonical URL copied.',
    copiedAgentPrompt: 'Prompt copied. Paste it into your desktop AI agent.',
    openingDesktopHint:
      'Opening desktop app and copying prompt as backup. If nothing opens, install the desktop app or paste it into your local agent.',
    copyFailed: 'Clipboard access blocked. Copy the text below manually.',
    manualCopyLabel: 'Manual copy text',
  },
  promptsSection: {
    heading: 'Just tell your AI what is bothering you.',
    subhead:
      'Chat in any language. Your AI speaks in plain words, matches your phone menus, and handles the technical steps automatically. Click any example to copy.',
    copyPrompt: 'Copy Prompt',
    copiedPrompt: 'Prompt copied.',
    items: [
      {
        id: 'notifications',
        category: 'Delayed / missed notifications',
        prompt:
          "My Chinese vivo phone doesn't show WhatsApp, Telegram, or banking notifications until I open the apps.",
      },
      {
        id: 'voice',
        category: 'Voice, Gemini & Android Auto',
        prompt:
          "Google Maps voice search and Gemini don't hear my mic on my phone or in my car via Android Auto.",
      },
      {
        id: 'battery',
        category: 'Overnight battery drain & CN ads',
        prompt:
          'My Redmi loses 15% battery overnight and shows Chinese ads. Help me clean it up safely.',
      },
      {
        id: 'play',
        category: 'Play Store, language & bold fonts',
        prompt:
          'Set up Google Play Store properly, stop the Chinese app store from hijacking links, and fix my app language and fonts.',
      },
      {
        id: 'nopc',
        category: 'No USB cable / No PC',
        prompt:
          'I have an OPPO ColorOS CN phone and no computer cable. Give me the step-by-step phone settings checklist.',
      },
      {
        id: 'undo',
        category: "Recorded changes",
        prompt:
          "Rollback. Keep the session folder. Restore recorded changes on the same phone and build. Manual changes and app data need separate recovery.",
      },
    ],
  },
  installSection: {
    eyebrow: '10-Second Setup',
    heading: 'Install without opening a terminal.',
    subhead:
      'Choose the easiest path for you. Once installed, just describe your phone issue in normal conversation.',
    option1Badge: 'Option 1 · Easiest (No Terminal)',
    option1Title: 'Paste one sentence into your AI agent',
    option1Desc:
      'Works with Antigravity, Claude Code, Cursor, OpenAI Codex CLI, OpenCode, and Gemini CLI. Your AI installs the skill into the right folder and starts guiding you.',
    option1Button: 'Copy Install Sentence',
    option1Copied: 'Install sentence copied.',
    option2Badge: 'Option 2 · One Command',
    option2Title: 'Auto-detect and install for all your AI agents',
    option2Desc: 'Runs via skills.sh and links the skill globally in one step.',
    option2Button: 'Copy Command',
    option2Copied: 'Command copied.',
    option3Toggle: 'Option 3: Manual GitHub clone, ZIP download, or developer prerequisites',
    option3Desc:
      'Need offline or manual folder placement? Pick your AI agent below to copy the exact clone script.',
    zipWarningTitle: 'Downloading a ZIP from GitHub?',
    zipWarningBody:
      'GitHub names the extracted folder cn-android-optimizer-main. Rename it to cn-android-optimizer so SKILL.md sits directly inside cn-android-optimizer/SKILL.md, or some AI agents will silently skip loading it.',
    unixTab: 'macOS / Linux',
    windowsTab: 'Windows PowerShell',
    copySnippet: 'Copy Manual Script',
    copiedSnippet: 'Manual script copied.',
    prereqHeading: 'About USB, Wireless Debugging & ADB setup',
    autoAdbNote:
      'You do not need to install ADB beforehand. When you start chatting, your AI offers to install Android Platform-Tools automatically if missing, supports both USB cable and Android 11+ Wireless Debugging on trusted Wi-Fi (never legacy adb tcpip 5555), or switches immediately to cable-free No-PC UI Mode.',
    onDeviceNote:
      'Without a USB cable, Android 11+ phones on trusted Wi-Fi can connect via Wireless Debugging (adb pair and adb connect, with hardware ro.serialno binding so verify and rollback survive post-reboot port changes), or use the phone-only checklist without a PC. Probe again after an OTA update.',
  },
  definition: {
    heading: 'How it works in 4 transparent steps.',
    passage:
      "CN Android Optimizer 3.1.0 (MIT, Python 3.9+). Review before applying. Checks original settings and reads them back after restoration. Global settings and Doze can affect other profiles. Back up first. Data recovery, banking and NFC compatibility cannot be guaranteed.",
    howItWorksHeading: 'What happens after you send your message',
    howItWorksSteps: [
      {
        step: '01',
        title: 'You describe the issue',
        detail:
          'Your AI asks whether you want USB cable or Android 11+ Wireless Debugging optimization on trusted Wi-Fi (and offers to install adb if missing), or a phone-only checklist.',
      },
      {
        step: '02',
        title: 'Read-only health check',
        detail:
          'Nothing is changed yet. Your AI inspects your phone and shows a clear plain-language table of what actually needs fixing.',
      },
      {
        step: '03',
        title: "Review before applying",
        detail:
          "Checks original settings and reads them back after restoration.",
      },
      {
        step: '04',
        title: 'Short phone checklist & safe exit',
        detail:
          "Turn off debugging and restore security options before testing banking apps.",
      },
    ],
    specs: [
      { value: '0 Root', label: "Read-only diagnosis", detail: "Review before applying" },
      { value: '10 Sec', label: 'No-Terminal Setup', detail: 'Paste 1 sentence into your AI agent' },
      { value: "LOG", label: "Recorded changes", detail: "Checks original settings and reads them back after restoration." },
      { value: "ADB", label: "Selected fixes only", detail: "Read-only diagnosis" },
    ],
  },
  simulator: {
    eyebrow: 'Interactive Phone Checker',
    heading: 'Check your phone brand and build a ready-to-paste AI message.',
    subhead:
      'Pick your brand and tick what annoys you. We check honest hardware limits, protected system apps, and write the exact prompt to paste into your AI (or switch to Developer CLI anytime).',
    selectOemLabel: '1. Select your phone brand',
    workflowLabel: '2. Choose how you want to fix it',
    workflowAi: 'Ask Your AI (Easiest)',
    workflowNoPc: 'No-PC Checklist',
    workflowCli: 'Developer CLI',
    cliPlatformUnix: 'macOS / Linux',
    cliPlatformWindows: 'Windows PowerShell',
    issuesLabel: '3. Tick what you want fixed',
    issues: {
      notifications: 'Delayed WhatsApp, Telegram, or banking notifications',
      voice: 'Google Maps / Gemini voice & Android Auto mic',
      batteryAds: 'Overnight battery drain & Chinese ads/bloatware',
      playLinks: 'Google Play Store setup & CN store hijacking links',
      localeFonts: 'App language (MoreLocale 2), bold fonts & Secure Keyboard',
      gps: 'Google Maps GPS drift in cities',
      wirelessAdb: 'Use Android 11+ Wireless Debugging on trusted Wi-Fi (no USB cable)',
      noCable: 'I have no USB cable / no PC (give me phone-only steps)',
    },
    aiPromptHeading: 'Ready-to-Paste Message for Your AI Agent',
    aiPromptTemplate:
      'I have a Chinese {brand} ({os}) phone. Please use cn-android-optimizer to help me safely fix: {issues}. Explain everything in plain language, ask before changing anything, and keep my banking apps and OTA updates safe.',
    aiPromptWirelessNote:
      'I want to connect via Android 11+ Wireless Debugging on my trusted home Wi-Fi (adb pair and adb connect, no USB cable).',
    aiPromptNoCableNote: 'I do not have a PC or USB cable, so please use No-PC UI Mode.',
    copyPrompt: 'Copy Message for AI',
    copiedPrompt: 'Message copied.',
    modeLabel: 'Optimization Mode',
    flagsLabel: 'Composable CLI Flags',
    modes: {
      focused: "focused (Selected fixes only)",
      balanced: "balanced (M3 + M7)",
      notifications: 'notifications (M3 only)',
      battery: "battery (Advice only)",
      voice: 'voice (M6 Gemini / Maps)',
      all: 'all (M1 + M2 + M3 + M6 + M7)',
    },
    flagLabels: {
      fixVoice: '--fix-voice (Gemini / Maps TTS)',
      fixPlayLinks: '--fix-play-links (Route to Play Store)',
      fixGps: '--fix-gps (Maps GPS accuracy)',
      grantMoreLocale2: '--grant-morelocale2 (App locale)',
      debloatSafe: "--debloat-safe + --recovery-record",
      oemTweaks: '--oem-tweaks (Verified OEM keys)',
    },
    adbPrereqHeading: 'USB / Wireless ADB Note for This Brand',
    clonedAppHeading: 'Cloned Apps Menu',
    androidAutoHeading: 'Android Auto Reality Check',
    hardLimitsHeading: 'Honest Hard Limits (No False Promises)',
    redZoneHeading: 'Protected Core System Packages (Never Touched)',
    commandsHeading: 'Developer CLI Pipeline (Probe -> Plan -> Apply -> Rollback)',
    noPcHeading: 'Tap-by-Tap Phone Checklist (No Computer Needed)',
    unsupportedHeading: 'Hard Stop: Non-AOSP Operating System',
    copyCommand: 'Copy Commands',
    copiedCommand: 'Commands copied.',
    openFullGuide: 'Open Full Phone Guide',
  },
  oemTable: {
    heading: 'Supported Chinese Phone Brands & Honest Status',
    colOem: 'Brand',
    colOs: 'Chinese ROM Family',
    colStatus: 'Status',
    colClone: 'Cloned Apps',
    colAa: 'Android Auto Stub',
    colGuide: 'Full Guide',
    aaValues: {
      present: 'SYSTEM stub present (OriginOS 5/6)',
      varies: 'Varies by build (checked live)',
      missing: 'No SYSTEM stub on CN ROM',
      unsupported: 'Non-AOSP (Unsupported)',
    },
    readGuide: 'View guide',
    unsupportedLabel: 'Hard stop',
  },
  modulesSection: {
    heading: 'Seven capabilities handled automatically under the hood.',
    subhead:
      'You never need to memorize flags. Your AI activates only what your live phone check shows is actually needed.',
    featuredTag: 'Most Requested Fix',
    items: [
      {
        code: 'M3',
        title: 'Instant Notifications, Smartwatches & Cloned Apps',
        summary:
          "Check notifications and incoming calls separately. Test again after reboot.",
        flags: '--mode balanced | --keep-apps | *#*#426#*#*',
      },
      {
        code: 'M6',
        title: 'Voice, Gemini & Android Auto (When Requested)',
        summary:
          "Check the phone build, car and connection. ADB cannot supply missing system components.",
        flags: '--fix-voice | --mode voice | --grant-assistant-personal-perms',
      },
      {
        code: 'M1',
        title: 'Google Play Store & Link Routing',
        summary:
          "Check both web and market links. Keep store updates enabled.",
        flags: '--fix-play-links',
      },
      {
        code: 'M2',
        title: 'App Language, Bold Fonts & Keyboard',
        summary:
          "Keep secure input for passwords. Check app language and fonts separately.",
        flags: '--grant-morelocale2',
      },
      {
        code: 'M4',
        title: 'Safe Chinese Bloatware & Ad Cleanup',
        summary:
          "Removal requires approval. Built-in stores stay. Automatic removal needs a recovery record for this build.",
        flags: '--debloat-safe | --debloat-pkgs',
      },
      {
        code: 'M5',
        title: 'GPS Accuracy, VoLTE/5G & Region Checks',
        summary:
          'Improves urban Google Maps GPS lock, walks through carrier VoLTE activation, and honestly explains hardware 5G/4G band or regional carrier limits.',
        flags: '--fix-gps',
      },
      {
        code: 'M7',
        title: 'Real Battery Diagnostics & Safe New-ROM Research',
        summary:
          'Reads live battery stats to identify real drainers on your exact unit and checks any brand-new ROM fixes through strict OWASP LLM01 JSON safety rules.',
        flags: '--mode battery | check_freshness.py | validate_actions.py',
      },
    ],
  },
  safetySection: {
    eyebrow: 'Safe by Design',
    heading: "Review before applying",
    subhead:
      "Back up first. Data recovery, banking and NFC compatibility cannot be guaranteed.",
    steps: [
      {
        number: '01',
        title: 'Inspects First, Never Guesses',
        detail:
          'Reads your real installed apps, permissions, and system toggles before suggesting a single fix.',
      },
      {
        number: '02',
        title: 'Protected Red-Zone System Lock',
        detail:
          'Programmatically blocks touching power managers (com.vivo.pem, com.miui.securitycenter, com.oplus.battery, com.hihonor.iaware), home launchers, Play Store, WebView, and NFC wallets.',
      },
      {
        number: '03',
        title: "User 0 · Doze",
        detail:
          "Global settings and Doze can affect other profiles.",
      },
      {
        number: '04',
        title: 'Live Read-Back Verification',
        detail:
          "Checks original settings and reads them back after restoration.",
      },
      {
        number: '05',
        title: 'Global Privacy Redaction & Banking / Digital-ID Exit',
        detail:
          "Turn off debugging and restore security options before testing banking apps.",
      },
    ],
    ecosystemHeading: 'Global App Ecosystem Built In',
    ecosystemSubhead:
      'Pre-mapped for worldwide banking, payments, messaging, smartwatches, and EV keys. Add any local bank or national eID app simply by naming it in chat.',
    bankingLabel: 'Global Banking & Digital Wallets',
    globalMessagingLabel: 'Global Messaging & Work',
    wearablesLabel: 'Smartwatches & Digital Car Keys',
  },
  faqSection: {
    heading: 'Common Questions, Plain Answers',
    subhead: 'Everything non-technical owners and AI search engines need to know.',
    items: [
      {
        question: 'Do I need to know terminal commands or coding to use CN Android Optimizer?',
        answer:
          'No. Paste one sentence into Antigravity, Claude Code, Cursor, OpenAI Codex CLI, OpenCode, or Gemini CLI to install the skill, then simply chat in your own language about what bothers you. Your AI asks whether you want USB cable or Android 11+ Wireless Debugging optimization on trusted Wi-Fi (and offers to install adb for you if needed), or a phone-only checklist.',
      },
      {
        question: 'Will this void my data or break banking apps, digital IDs, or OTA updates?',
        answer:
          "Back up first. Data recovery, banking and NFC compatibility cannot be guaranteed. Turn off debugging and restore security options before testing banking apps.",
      },
      {
        question: 'Can ADB enable Android Auto on Xiaomi HyperOS China ROM?',
        answer:
          "Check the phone build, car and connection. ADB cannot supply missing system components.",
      },
      {
        question: 'What if I do not have a USB cable or do not want to plug my phone into a computer?',
        answer:
          'On Android 11+ over trusted home Wi-Fi, you can connect without a USB cable via Wireless Debugging (adb pair and adb connect; hardware serial binding keeps verify and rollback working even if the port changes after reboot, and legacy adb tcpip 5555 is never used). Otherwise use the phone-only checklist without a PC. Probe again after an OTA update.',
      },
      {
        question: 'Why is Huawei HarmonyOS NEXT explicitly unsupported?',
        answer:
          'Huawei HarmonyOS NEXT removed the Android/AOSP runtime and standard ADB tooling. When the tool detects HarmonyOS NEXT without AOSP support, it stops immediately and explains clearly that only Android-based Chinese phones are supported.',
      },
      {
        question: 'What if I want to undo everything later?',
        answer:
          "Keep the session folder. Restore recorded changes on the same phone and build. Manual changes and app data need separate recovery. Checks original settings and reads them back after restoration.",
      },
    ],
  },
  oemPage: {
    breadcrumbHome: 'Home',
    breadcrumbOems: 'Supported Phones',
    titleTemplate: '{brand} ({os}) Safe Non-Root Optimization Guide',
    descriptionTemplate:
      'Plain-language AI setup, USB prerequisites, protected Red-Zone list, honest limits, and tap-by-tap phone checklist for imported {brand} ({os}) phones.',
    verifiedSdkLabel: 'Verified up to Android SDK',
    clonedFeatureLabel: 'Cloned Apps Menu',
    adbPrereqTitle: 'USB / Wireless ADB Setup & Brand Notes',
    hardLimitsTitle: 'Honest Hard Limits (Read First)',
    redZoneTitle: 'Protected Red-Zone System Packages',
    redZoneSubtitle:
      "Back up first. Data recovery, banking and NFC compatibility cannot be guaranteed.",
    safeTweaksTitle: 'Verified Safe OEM Keys (--oem-tweaks)',
    safeTweaksColKey: 'Setting Key',
    safeTweaksColSafe: 'Safe Value',
    safeTweaksColRollback: "Recorded changes",
    safeTweaksColEffect: 'Effect',
    debloatTitle: "--debloat-safe + --recovery-record",
    debloatNote:
      "Removal requires approval. Built-in stores stay. Automatic removal needs a recovery record for this build.",
    cliTitle: 'Developer CLI Quick Start (Optional)',
    uiChecklistTitle: 'On-Phone Tap-by-Tap Checklist',
    exitGateTitle: 'Banking & Digital-ID Safe Exit Reminder',
    exitGateBody:
      "Turn off debugging and restore security options before testing banking apps.",
    otherOemsTitle: 'Other Supported Phone Brands',
    backHome: 'Back to Overview',
  },
  oems: {
    'vivo-originos': {
      summary:
        "OriginOS 4 / 5 / 6. Review before applying. Global settings and Doze can affect other profiles.",
      adbPrereq:
        "设置 → 系统管理 → 开发者选项 → USB 调试. Turn off debugging and restore security options before testing banking apps.",
      androidAutoNote:
        "Check the phone build, car and connection. ADB cannot supply missing system components.",
      hardLimits: [
        "Back up first. Data recovery, banking and NFC compatibility cannot be guaranteed.",
        'Built-in Jovi/OriginOS CN AI, Circle to Search, Google Timeline, global WearOS watches, and eSIM remain CN ROM restricted.',
        'Missing physical 5G/4G bands (such as Europe 4G B20, North America B12/B71, or 5G n77/n78) cannot be added via software.',
      ],
      uiChecklist: [
        'Turn off Sleep standby optimization in Settings -> Battery -> Battery saver management.',
        'For Google Play Services, Google, Gemini, and your core messaging/banking apps: allow High background power consumption, enable Autostart and Associated startup, disable Pause app activity if unused, and lock 3 to 5 chat apps in Recents.',
        "Keep secure input for passwords. Check app language and fonts separately.",
        'If bold accented characters look distorted, switch the system font in Themes / Display -> Font to Roboto or Noto Sans.',
        "Check both web and market links. Keep store updates enabled.",
      ],
      redZoneNote:
        'Disabling com.vivo.pem breaks Google Play connectivity and thermal control; com.vivo.wallet and com.vivo.nfc host digital car keys (Tesla, BYD, VinFast, BMW).',
    },
    'oppo-coloros': {
      summary:
        'Beta profile for OPPO, OnePlus, and realme on ColorOS 14 to 17 CN. Requires enabling Disable permission monitoring for USB mode.',
      adbPrereq:
        'In Settings -> Additional settings -> Developer options, turn on both USB debugging and Disable permission monitoring so your AI can grant permissions cleanly.',
      androidAutoNote:
        "Check the phone build, car and connection. ADB cannot supply missing system components.",
      hardLimits: [
        'Some ColorOS CN builds limit manual Autostart in Settings to 5 apps. Pick your top 5 in Settings and let ADB Doze/AppOps cover the rest.',
        'Do not update global Google apps through the Chinese App Market, as it can silently reset background permissions.',
        'Certain China-domestic OnePlus/realme units may face regional call locks outside China; built-in Breeno AI and missing physical 5G/4G bands remain CN ROM limits.',
      ],
      uiChecklist: [
        'Enable Basic Google Services in Settings -> Users & accounts -> Google Services.',
        'Turn off Sleep standby optimization in Settings -> Battery -> Advanced settings.',
        'For Google Play Services and your top 5 chat/banking apps: enable Allow background activity and Allow auto-launch, turn off Pause app activity if unused, and lock 3 to 5 apps in Recents.',
        "Keep secure input for passwords. Check app language and fonts separately.",
        "Check both web and market links. Keep store updates enabled.",
      ],
      redZoneNote:
        'Never remove com.oplus.athena, com.oplus.battery, or com.finshell.wallet; they govern memory stability, thermal safety, and NFC car keys.',
    },
    'xiaomi-hyperos': {
      summary:
        "HyperOS 1 / 2 / 3. Check the phone build, car and connection. ADB cannot supply missing system components.",
      adbPrereq:
        'Enable both USB debugging and USB debugging (Security settings) in Developer options. Xiaomi requires signing into a Mi Account with an active SIM to flip the security toggle.',
      androidAutoNote:
        "Check the phone build, car and connection. ADB cannot supply missing system components.",
      hardLimits: [
        "Check the phone build, car and connection. ADB cannot supply missing system components.",
        'System Settings ship in Chinese and English only. MoreLocale 2 localizes third-party and Google apps into your language while Settings stay English.',
        'Bootloader unlocking is strictly restricted and breaks banking and digital-ID apps if left unlocked.',
        'Built-in HyperAI/XiaoAI and missing physical 5G/4G bands cannot be unlocked via software.',
      ],
      uiChecklist: [
        'Enable Basic Google Services (Settings -> Additional settings -> Accounts & sync) and install Play Store from GetApps.',
        'For Play Services and core chat/banking apps: turn on Autostart, set Battery saver to No restrictions, lock 3 to 5 apps in Recents, and in Security -> Boost speed set Clear cache and Turn off mobile data when locked to Never.',
        'Revoke msa and System Daemon in Authorization & revocation; disable Receive recommendations inside Security, Themes, File Manager, and Downloads.',
        "Keep secure input for passwords. Check app language and fonts separately.",
      ],
      redZoneNote:
        'Touching com.miui.securitycenter, com.xiaomi.finddevice, or com.miui.powerkeeper risks bootloops or broken battery and refresh-rate control.',
    },
    'honor-magicos': {
      summary:
        'Beta profile for HONOR MagicOS 8 to 10 CN with a built-in Google Play Services switch and the 3-toggle App Launch rule.',
      adbPrereq:
        'Turn on USB debugging and Allow ADB debugging in charging only mode in Settings -> System & updates -> Developer options.',
      androidAutoNote:
        "Check the phone build, car and connection. ADB cannot supply missing system components.",
      hardLimits: [
        'MagicOS CN defaults voice hooks to YOYO; your AI verifies live read-back after switching to Google/Gemini.',
        'Built-in YOYO CN AI, Circle to Search, Google Timeline, global WearOS watches, eSIM, and missing physical 5G/4G bands remain CN ROM limits.',
      ],
      uiChecklist: [
        'Turn on Google Play Services in Settings -> Users & accounts / Apps, then install Play Store from HONOR App Market.',
        'In Settings -> Apps -> App launch: turn OFF Manage automatically and turn ON Auto-launch, Secondary launch, and Run in background for Play Services and core chat/banking apps.',
        'Enable Stay connected when device sleeps in Battery -> More battery settings and lock 3 to 5 chat apps in Recents.',
        "Keep secure input for passwords. Check app language and fonts separately.",
        'Turn off User Experience Improvement Program, Personalized ads, and HONOR RAM Turbo if available.',
      ],
      redZoneNote:
        'Keep com.hihonor.iaware, com.huawei.powergenie, com.hihonor.systemmanager, and com.hihonor.wallet untouched to protect scheduling and NFC.',
    },
    'generic-aosp': {
      summary:
        'Safe standard Android profile for Nubia, RedMagic MyOS, ZTE, Lenovo ZUI, Meizu Flyme AIOS, and newly released Chinese Android models.',
      adbPrereq:
        'Enable USB debugging in Developer options. Zero speculative OEM system keys or package removals are ever applied in fallback mode.',
      androidAutoNote:
        "Check the phone build, car and connection. ADB cannot supply missing system components.",
      hardLimits: [
        'Applies only verified Tier-1 standard Android fixes (Doze whitelist, AppOps, standby buckets, voice discovery, and Wi-Fi/BLE scan tuning).',
        'English/Chinese-only ROMs (such as Nubia MyOS or Lenovo ZUI) use MoreLocale 2 to localize apps into your preferred language.',
        'Missing physical 5G/4G hardware bands cannot be unlocked via software.',
      ],
      uiChecklist: [
        'Enable Google Basic Services in Settings -> Google / Users & accounts.',
        'Allow Autostart and unrestricted background running for Google Play Services and core messaging/banking apps; disable Pause app activity if unused.',
        'Turn off sleep network cutoff in Battery settings and lock 3 to 5 chat apps in Recents.',
        "Keep secure input for passwords. Check app language and fonts separately.",
      ],
      redZoneNote:
        'Fallback mode removes zero packages and protects all core Android frameworks, Play Store, WebView, and NFC services.',
    },
    'huawei-harmonyos-next': {
      summary:
        'Explicit Hard Stop: HarmonyOS NEXT removed Android/AOSP completely, so Android optimization scripts cannot run on it.',
      adbPrereq: 'Unsupported OS: Non-AOSP architecture. Do not run Android ADB optimization scripts.',
      androidAutoNote: 'Unsupported: HarmonyOS NEXT has no Android framework or Google Mobile Services layer.',
      hardLimits: [
        'HarmonyOS NEXT does not run Android apps or standard ADB pm, appops, or deviceidle commands.',
        'Your AI detects HarmonyOS NEXT automatically and stops immediately with a clear explanation.',
        'Older HarmonyOS 4.x devices still use AOSP underneath but lack native GMS, so simple ADB tweaks cannot restore GMS or Android Auto.',
      ],
      uiChecklist: [
        'Android ADB workflows do not apply to HarmonyOS NEXT.',
        'Use native HarmonyOS app management settings and AppGallery on HarmonyOS NEXT devices.',
      ],
      redZoneNote: 'Execution halts before generating any mutation script on HarmonyOS NEXT.',
    },
  },
  starSection: {
    heading: 'Did this help your phone?',
    body: 'CN Android Optimizer is free and MIT open source. If it saved you time or fixed your notifications, giving the repo a star on GitHub takes two seconds and helps other imported Android owners find it.',
    oemCompactBody: 'Free and MIT open source. A star on GitHub helps other owners of this brand find safe, non-root guidance.',
    primaryCta: 'Star on GitHub',
    secondaryCta: 'Report an issue / Contribute',
  },
  quickInstall: {
    dialogTitle: 'Quick 10-Second Setup',
    copiedBadge: 'Install prompt copied',
    readyBadge: 'Ready to install',
    subtitle: 'Paste this into your desktop AI agent (Antigravity, Claude Code, Cursor, Codex, OpenCode, or Gemini CLI).',
    tabAi: 'Paste to AI',
    tabNpx: 'npx command',
    copyAgain: 'Copy again',
    copiedConfirm: 'Copied',
    copyFailed: 'Clipboard access blocked. Select and copy the text above manually.',
    githubNote: 'MIT open source, read-only diagnosis, zero root. Open the GitHub repo to inspect the code and leave a star if it helps.',
    openGithubCta: 'Open GitHub & Star Repo',
    viewFullGuide: 'View full guide below',
    closeLabel: 'Close quick install dialog',
    postCopyNudge: 'Useful?',
    postCopyStarLink: 'Star on GitHub',
  },
  footer: {
    tagline: 'Open-source, plain-language AI skill for imported Chinese Android phones worldwide.',
    metaLine: "MIT · 3.1.0 · Python 3.9+",
    oemGuidesHeading: 'Phone Brand Guides',
    surfacesHeading: 'AI & Discovery Surfaces',
    languagesHeading: 'Languages',
    mdTwinLabel: 'Page Markdown (.md)',
  },
};
