import type { LocaleDictionary } from '../types';

export const zh: LocaleDictionary = {
  meta: {
    title: 'CN Android Optimizer: 对话即可优化海外使用的国行安卓手机',
    description: "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. 只读检查. 先审核再应用.",
    ogSubtitle: '面向全球用户的国行安卓免 Root AI 助手 Skill，10 秒安装',
  },
  nav: {
    prompts: '示例指令',
    install: '安装',
    oems: '支持机型',
    safety: '安全保障',
    faq: '常见问题',
    github: 'GitHub',
    starShort: 'Star',
    starAria: '在 GitHub 上为 cn-android-optimizer 点亮 Star',
    languageLabel: '语言',
    menuLabel: '切换导航菜单',
  },
  statusLabels: {
    verified: '已实机验证',
    beta: '测试版',
    fallback: '通用 AOSP',
    unsupported: '不支持',
  },
  hero: {
    eyebrow: '开源全球 AI Agent Skill',
    headline: '只需像聊天一样告诉 AI，即可安全优化国行安卓手机。',
    subhead:
      "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. 只读检查. 先审核再应用.",
    primaryCta: '10 秒快速安装',
    secondaryCta: '查看示例提问',
    chatCardHeader: '从自然语言描述到已验证的安全操作',
    chatCardBadge: "ADB · 只读检查",
    userSaysLabel: '你只需这样告诉 AI',
    userSaysQuote:
      '“我的国行 vivo 手机收 WhatsApp 和银行通知总是延迟，而且夜间掉电快，请帮我安全优化。”',
    specRows: [
      {
        step: '01',
        label: '只读健康检查',
        value: '先全面检测手机状态，绝不擅自修改任何设置',
        status: '零写入',
      },
      {
        step: '02',
        label: '通俗说明，等你确认',
        value: '用直白语言列出真正需要调整的项目，同意后再执行',
        status: '由你决定',
      },
      {
        step: '03',
        label: "更改记录",
        value: "保存原始值并在恢复后回读检查。",
        status: "LOG",
      },
      {
        step: '04',
        label: '银行与数字证件安全退出',
        value: "关闭调试并恢复安全设置后再测试银行应用。",
        status: '安全退出',
      },
    ],
    specFooter: '支持 USB 数据线、Android 11+ 受信任 Wi-Fi 无线调试（缺 ADB 时 AI 主动帮你安装），也支持零电脑的手机端逐步清单。',
  },
  pageActions: {
    groupLabel: '页面与桌面 AI 快捷操作',
    copyMarkdown: '复制 Markdown',
    viewMarkdown: '查看 .md',
    copyUrl: '复制链接',
    openInAi: '在桌面 AI 中打开',
    desktopOnlyNote:
      '仅支持桌面 AI 应用。网页版（chatgpt.com、claude.ai、gemini.google.com）无法安装技能或运行 USB/ADB。',
    openAntigravity: 'Antigravity 桌面版',
    openClaudeDesktop: 'Claude Desktop (Code)',
    openCursorDesktop: 'Cursor 桌面版',
    openCodexDesktop: 'Codex / ChatGPT 桌面版',
    copyAgentPrompt: '复制提示词用于其他桌面代理',
    share: '分享',
    copiedMarkdown: '已复制 Markdown 内容。',
    copiedUrl: '已复制规范链接。',
    copiedAgentPrompt: '提示词已复制，请粘贴至桌面 AI 代理。',
    openingDesktopHint:
      '正在唤起桌面应用并备份提示词到剪贴板。若未打开，请先安装桌面版或粘贴到本地代理。',
    copyFailed: '无法访问剪贴板，请手动复制下方文本。',
    manualCopyLabel: '手动复制文本框',
  },
  promptsSection: {
    heading: '直接告诉 AI 哪里用着不顺手。',
    subhead:
      '支持任意语言对话。AI 会用通俗语言沟通、对应你手机上的真实菜单名，并自动完成底层操作。点击任意卡片即可复制发送。',
    copyPrompt: '复制这句话',
    copiedPrompt: '已复制提示词。',
    items: [
      {
        id: 'notifications',
        category: '消息通知延迟 / 漏推',
        prompt:
          '我的国行 vivo 手机不打开 WhatsApp、Telegram 或银行应用就收不到推送通知，请帮我安全修复。',
      },
      {
        id: 'voice',
        category: '语音、Gemini 与 Android Auto',
        prompt:
          'Google Maps 语音搜索和 Gemini 在手机或车机 Android Auto 上听不到我的麦克风声音。',
      },
      {
        id: 'battery',
        category: '夜间掉电与系统广告',
        prompt:
          '我的 Redmi 夜间待机掉电 15% 还有很多系统广告，请帮我安全清理和省电。',
      },
      {
        id: 'play',
        category: 'Play 商店、应用语言与字体',
        prompt:
          '请帮我正确配置 Google Play 商店，阻止自带商店劫持链接，并修复应用语言和粗体字体显示。',
      },
      {
        id: 'nopc',
        category: '没有数据线 / 没有电脑',
        prompt:
          '我用的是国行 OPPO ColorOS 手机，手边没有电脑数据线，请给我一步步在手机上点击的设置清单。',
      },
      {
        id: 'undo',
        category: "更改记录",
        prompt:
          "Rollback. 保留会话文件夹，仅在同一设备和版本上恢复已记录的设置。手动更改和应用数据需单独恢复。",
      },
    ],
  },
  installSection: {
    eyebrow: '10 秒极速安装',
    heading: '无需打开终端也能完成安装。',
    subhead: '任选最顺手的方式。装好后，直接用日常语言描述手机问题即可。',
    option1Badge: '方式 1 · 最简单（无需终端）',
    option1Title: '复制一句话粘贴到你的 AI 助手对话框',
    option1Desc:
      '支持 Antigravity、Claude Code、Cursor、OpenAI Codex CLI、OpenCode 与 Gemini CLI。AI 会自动将 Skill 装进正确目录并开始引导你。',
    option1Button: '复制安装指令',
    option1Copied: '安装指令已复制。',
    option2Badge: '方式 2 · 一行命令',
    option2Title: '自动检测并全局安装到所有 AI 助手',
    option2Desc: '通过 skills.sh 一步完成检测与链接。',
    option2Button: '复制命令',
    option2Copied: '命令已复制。',
    option3Toggle: '方式 3：手动 GitHub 克隆、ZIP 下载或开发者前置说明',
    option3Desc: '如需手动放置到指定目录，选择下方 AI 助手复制对应克隆脚本。',
    zipWarningTitle: '通过 GitHub 下载 ZIP 压缩包？',
    zipWarningBody:
      'GitHub 解压后的目录名默认为 cn-android-optimizer-main。请务必改名为 cn-android-optimizer，确保 SKILL.md 位于 cn-android-optimizer/SKILL.md，否则部分 AI 助手会静默跳过加载。',
    unixTab: 'macOS / Linux',
    windowsTab: 'Windows PowerShell',
    copySnippet: '复制手动脚本',
    copiedSnippet: '手动脚本已复制。',
    prereqHeading: '关于 USB、无线调试与 ADB 安装',
    autoAdbNote:
      '无需提前自行配置 ADB。开始对话后，若电脑缺少 ADB，AI 会主动询问并帮你自动安装 Android Platform-Tools，同时支持 USB 数据线和 Android 11+ 受信任家庭 Wi-Fi 无线调试（绝不使用旧版不加密的 adb tcpip 5555），或直接切到免电脑手动模式。',
    onDeviceNote:
      '没有数据线时，Android 11+ 设备可在受信任 Wi-Fi 上通过无线调试连接（adb pair 与 adb connect，基于硬件 ro.serialno 绑定，重启换端口后 verify 和 rollback 仍有效），或使用无电脑手机清单。系统更新后请重新检测。',
  },
  definition: {
    heading: '透明可控的 4 步优化流程。',
    passage:
      "CN Android Optimizer 3.2.0 (MIT, Python 3.9+). 先审核再应用. 保存原始值并在恢复后回读检查。 全局设置和 Doze 可能影响其他用户。 请先备份。无法保证数据恢复、银行应用及 NFC 的兼容性。",
    howItWorksHeading: '发出消息后 AI 会按这 4 步执行',
    howItWorksSteps: [
      {
        step: '01',
        title: '你用日常语言描述问题',
        detail: 'AI 询问你希望使用 USB 数据线或 Android 11+ 受信任 Wi-Fi 无线调试自动优化（缺 adb 时主动帮你装），还是使用无电脑手动清单。',
      },
      {
        step: '02',
        title: '只读健康体检',
        detail: '尚未修改任何设置，AI 检查实机状态并用通俗表格列出真正需要修复的项目。',
      },
      {
        step: '03',
        title: "先审核再应用",
        detail: "保存原始值并在恢复后回读检查。",
      },
      {
        step: '04',
        title: '简短手点清单与安全退出',
        detail: "关闭调试并恢复安全设置后再测试银行应用。",
      },
    ],
    specs: [
      { value: '0 Root', label: "只读检查", detail: "先审核再应用" },
      { value: '10 秒', label: '免终端安装', detail: '粘贴 1 句话给 AI 即可就绪' },
      { value: "LOG", label: "更改记录", detail: "保存原始值并在恢复后回读检查。" },
      { value: "ADB", label: "仅所选项", detail: "只读检查" },
    ],
  },
  simulator: {
    eyebrow: '交互式机型检查与提示词生成',
    heading: '选择你的手机品牌，即时生成发给 AI 的专属对话。',
    subhead:
      '勾选困扰你的问题，立刻查看真实硬限制、受保护系统应用，并一键复制最合适的提示词（也可随时切换开发者 CLI 模式）。',
    selectOemLabel: '1. 选择你的手机品牌',
    workflowLabel: '2. 选择处理方式',
    workflowAi: '告诉 AI（最简单）',
    workflowNoPc: '无电脑手机清单',
    workflowCli: '开发者 CLI',
    cliPlatformUnix: 'macOS / Linux',
    cliPlatformWindows: 'Windows PowerShell',
    issuesLabel: '3. 勾选你想解决的问题',
    issues: {
      notifications: 'WhatsApp、Telegram 或银行通知延迟',
      voice: 'Google Maps / Gemini 语音与 Android Auto 麦克风',
      batteryAds: '夜间待机掉电与系统广告/预装清理',
      playLinks: 'Google Play 配置与自带商店劫持链接',
      localeFonts: '应用语言 (MoreLocale 2)、粗体字体与安全键盘',
      gps: '城市里 Google Maps GPS 漂移',
      wirelessAdb: '在受信任 Wi-Fi 上使用 Android 11+ 无线调试（无需数据线）',
      noCable: '手边没有数据线或电脑（请给纯手机操作步骤）',
    },
    aiPromptHeading: '专属提示词（复制粘贴发给 AI 即可）',
    aiPromptTemplate:
      '我有一台国行 {brand} ({os}) 手机，请用 cn-android-optimizer 帮我安全解决以下问题：{issues}。请用通俗易懂的语言说明，修改任何设置前先让我确认，并确保银行应用和系统 OTA 更新不受影响。',
    aiPromptWirelessNote:
      '我希望在受信任的家庭 Wi-Fi 上通过 Android 11+ 无线调试连接（adb pair 与 adb connect，不使用 USB 数据线）。',
    aiPromptNoCableNote: '我没有电脑和数据线，请使用无电脑手动模式。',
    copyPrompt: '复制发给 AI',
    copiedPrompt: '提示词已复制。',
    modeLabel: '优化模式',
    flagsLabel: '组合 CLI 参数',
    modes: {
      focused: "focused (仅所选项)",
      balanced: "balanced (M3 + M7)",
      notifications: 'notifications (仅 M3)',
      battery: "battery (仅建议)",
      voice: 'voice (仅 M6 语音)',
      all: 'all (M1 + M2 + M3 + M6 + M7)',
    },
    flagLabels: {
      fixVoice: '--fix-voice (Gemini / Maps 语音)',
      fixPlayLinks: '--fix-play-links (链接导向 Play)',
      fixGps: '--fix-gps (城市 GPS 精度)',
      grantMoreLocale2: '--grant-morelocale2 (应用区域语言)',
      debloatSafe: "--debloat-safe + --recovery-record",
      oemTweaks: '--oem-tweaks (已验证厂商键值)',
    },
    adbPrereqHeading: '该品牌 USB / 无线调试 ADB 注意事项',
    clonedAppHeading: '应用分身菜单',
    androidAutoHeading: 'Android Auto 真实支持情况',
    hardLimitsHeading: '如实告知的硬限制（绝不虚报）',
    redZoneHeading: '受保护的核心系统包（绝不触碰）',
    commandsHeading: '开发者命令行流水线 (探测 -> 规划 -> 应用 -> 还原)',
    noPcHeading: '手机端逐步设置清单（无需电脑）',
    unsupportedHeading: '安全终止：非 AOSP 操作系统',
    copyCommand: '复制命令',
    copiedCommand: '命令已复制。',
    openFullGuide: '打开该品牌完整指南',
  },
  oemTable: {
    heading: '支持的国行手机品牌与实测状态',
    colOem: '品牌',
    colOs: '国行系统',
    colStatus: '状态',
    colClone: '应用分身',
    colAa: 'Android Auto 组件',
    colGuide: '完整指南',
    aaValues: {
      present: '内置 SYSTEM 组件 (OriginOS 5/6)',
      varies: '视版本而定 (AI 实机检测)',
      missing: '国行 ROM 缺失 SYSTEM 组件',
      unsupported: '非 AOSP (不支持)',
    },
    readGuide: '查看指南',
    unsupportedLabel: '安全终止',
  },
  modulesSection: {
    heading: 'AI 在幕后自动协调的七大核心能力。',
    subhead: '你无需记忆任何参数，AI 会根据实机体检结果只开启真正需要的修复模块。',
    featuredTag: '最高频需求',
    items: [
      {
        code: 'M3',
        title: '即时推送、智能手表与应用分身',
        summary:
          "分别测试锁屏消息和来电，重启后再试。",
        flags: '--mode balanced | --keep-apps | *#*#426#*#*',
      },
      {
        code: 'M6',
        title: '语音助手、Gemini 与 Android Auto（按需）',
        summary:
          "检查系统版本、车辆和连接。ADB 无法补充缺失的系统组件。",
        flags: '--fix-voice | --mode voice | --grant-assistant-personal-perms',
      },
      {
        code: 'M1',
        title: 'Google Play 商店与链接防劫持',
        summary: "分别测试网页和商店链接，保留商店更新。",
        flags: '--fix-play-links',
      },
      {
        code: 'M2',
        title: '应用语言、粗体字体与密码键盘',
        summary:
          "输入密码时保留安全键盘。单独检查语言和字体。",
        flags: '--grant-morelocale2',
      },
      {
        code: 'M4',
        title: '安全精简国行广告与冗余应用',
        summary: "卸载需同意。保留系统商店。自动卸载需有该版本的恢复记录。",
        flags: '--debloat-safe | --debloat-pkgs',
      },
      {
        code: 'M5',
        title: 'GPS 定位精度、VoLTE/5G 与锁区检测',
        summary: '改善城市 Google Maps 定位精度，区分运营商 VoLTE 开关与无法靠软件解锁的 5G/4G 硬件频段。',
        flags: '--fix-gps',
      },
      {
        code: 'M7',
        title: '实机耗电分析与 OWASP LLM01 安全检索',
        summary: '读取实机耗电统计定位真实耗电大户，并在遇到新系统版本时通过严格 JSON 白名单校验社区方案。',
        flags: '--mode battery | check_freshness.py | validate_actions.py',
      },
    ],
  },
  safetySection: {
    eyebrow: '原生安全设计',
    heading: "先审核再应用",
    subhead: "请先备份。无法保证数据恢复、银行应用及 NFC 的兼容性。",
    steps: [
      {
        number: '01',
        title: '先体检，绝不盲猜',
        detail: '先读取手机真实应用、权限与开关状态，再提出针对性建议。',
      },
      {
        number: '02',
        title: 'Red-Zone 核心系统锁',
        detail:
          '代码级禁止触碰电源核心 (com.vivo.pem、com.miui.securitycenter、com.oplus.battery、com.hihonor.iaware)、桌面、Play 商店、WebView 与 NFC 钱包。',
      },
      {
        number: '03',
        title: "User 0 · Doze",
        detail: "全局设置和 Doze 可能影响其他用户。",
      },
      {
        number: '04',
        title: '实时回读校验',
        detail: "保存原始值并在恢复后回读检查。",
      },
      {
        number: '05',
        title: '全球隐私脱敏与银行/电子证件安全退出',
        detail: "关闭调试并恢复安全设置后再测试银行应用。",
      },
    ],
    ecosystemHeading: '内置全球高频应用生态',
    ecosystemSubhead: '覆盖全球主流银行、电子钱包、即时通讯、手表与数字车钥匙；如有本地银行或电子证件应用，直接在聊天中告知即可保护。',
    bankingLabel: '全球银行与支付钱包',
    globalMessagingLabel: '即时通讯与办公',
    wearablesLabel: '智能手表与数字车钥匙',
  },
  faqSection: {
    heading: '常见问题，直白解答',
    subhead: '面向非技术用户与 AI 搜索引擎的清晰说明。',
    items: [
      {
        question: '不懂命令行或编程也能使用 CN Android Optimizer 吗？',
        answer:
          '完全可以。只需复制一句话粘贴到 Antigravity、Claude Code、Cursor、Codex CLI、OpenCode 或 Gemini CLI 即可自动安装，之后用日常中文或任意语言说出你的问题。AI 会主动询问是否通过 USB 数据线或 Android 11+ 受信任 Wi-Fi 无线调试优化（缺 adb 时主动帮你安装），也可直接切换无电脑手机设置清单。',
      },
      {
        question: '会影响银行应用、数字证件或官方 OTA 系统更新吗？',
        answer:
          "请先备份。无法保证数据恢复、银行应用及 NFC 的兼容性。 关闭调试并恢复安全设置后再测试银行应用。",
      },
      {
        question: '能通过 ADB 在小米国行 HyperOS 上启用 Android Auto 吗？',
        answer:
          "检查系统版本、车辆和连接。ADB 无法补充缺失的系统组件。",
      },
      {
        question: '没有数据线或不想把手机连电脑怎么办？',
        answer:
          'Android 11+ 手机在受信任的家庭 Wi-Fi 下无需数据线即可使用无线调试（adb pair 与 adb connect；硬件序列号绑定可确保重启换端口后 verify 和 rollback 依然有效，绝不使用旧版 adb tcpip 5555）。如不使用电脑，请直接按手机端手动清单操作，OTA 更新后重新检测。',
      },
      {
        question: '为什么明确不支持华为 HarmonyOS NEXT？',
        answer:
          'HarmonyOS NEXT 已完全移除 Android/AOSP 运行时及标准 ADB 接口。检测到该系统时工具会立即安全终止并说明原因。',
      },
      {
        question: '以后想撤销所有改动怎么办？',
        answer:
          "保留会话文件夹，仅在同一设备和版本上恢复已记录的设置。手动更改和应用数据需单独恢复。 保存原始值并在恢复后回读检查。",
      },
    ],
  },
  oemPage: {
    breadcrumbHome: '首页',
    breadcrumbOems: '支持机型',
    titleTemplate: '{brand} ({os}) 免 Root 安全优化指南',
    descriptionTemplate:
      '面向全球用户的国行 {brand} ({os}) AI 对话优化、USB 前置说明、Red-Zone 红区保护清单、真实限制与手机端手动清单。',
    verifiedSdkLabel: '已验证最高 Android SDK',
    clonedFeatureLabel: '应用分身菜单',
    adbPrereqTitle: 'USB / 无线调试 ADB 注意事项',
    hardLimitsTitle: '真实硬限制（先看这里）',
    redZoneTitle: 'Red-Zone 核心系统保护清单',
    redZoneSubtitle: "请先备份。无法保证数据恢复、银行应用及 NFC 的兼容性。",
    safeTweaksTitle: '已验证安全厂商键值 (--oem-tweaks)',
    safeTweaksColKey: '设置键值',
    safeTweaksColSafe: '优化值',
    safeTweaksColRollback: "更改记录",
    safeTweaksColEffect: '作用',
    debloatTitle: "--debloat-safe + --recovery-record",
    debloatNote: "卸载需同意。保留系统商店。自动卸载需有该版本的恢复记录。",
    cliTitle: '开发者 CLI 快速参考（可选）',
    uiChecklistTitle: '手机端逐步手动设置清单',
    exitGateTitle: '银行与数字证件安全退出提醒',
    exitGateBody: "关闭调试并恢复安全设置后再测试银行应用。",
    otherOemsTitle: '其他支持的手机品牌',
    backHome: '返回总览',
  },
  oems: {
    'vivo-originos': {
      summary: "OriginOS 4 / 5 / 6. 先审核再应用. 全局设置和 Doze 可能影响其他用户。",
      adbPrereq: "设置 → 系统管理 → 开发者选项 → USB 调试. 关闭调试并恢复安全设置后再测试银行应用。",
      androidAutoNote: "检查系统版本、车辆和连接。ADB 无法补充缺失的系统组件。",
      hardLimits: [
        "请先备份。无法保证数据恢复、银行应用及 NFC 的兼容性。",
        '系统内置蓝心/Jovi AI、画圈搜索、Google 时间轴、国际版 WearOS 与 eSIM 仍受国行系统限制。',
        '缺失的海外 5G/4G 物理频段（如欧洲 B20、北美 B12/B71 或 5G n77/n78）无法通过软件开启。',
      ],
      uiChecklist: [
        '在设置 -> 电池 -> 省电管理中关闭睡眠待机优化。',
        '对 Play 服务、Google、Gemini 及核心聊天/银行应用：开启后台高耗电、自启动与关联启动，关闭未使用时暂停活动，并在最近任务锁定 3 至 5 个核心聊天应用。',
        "输入密码时保留安全键盘。单独检查语言和字体。",
        '若外文粗体变音符号显示异常，在主题/显示 -> 字体中切换为 Roboto 或 Noto Sans。',
        "分别测试网页和商店链接，保留商店更新。",
      ],
      redZoneNote: '停用 com.vivo.pem 会导致 Google Play 断连与温控异常；com.vivo.wallet 与 com.vivo.nfc 承载数字车钥匙（Tesla、BYD、VinFast、BMW）。',
    },
    'oppo-coloros': {
      summary: 'OPPO、OnePlus 与 realme 国行 ColorOS 14 至 17 Beta 配置。插线模式需额外打开“禁止权限监控”。',
      adbPrereq: '在开发者选项中同时打开 USB 调试和禁止权限监控，以便 AI 顺利授予后台权限。',
      androidAutoNote: "检查系统版本、车辆和连接。ADB 无法补充缺失的系统组件。",
      hardLimits: [
        '部分 ColorOS 国行版限制 UI 自启动数量为 5 个，建议优先给最关键 5 个应用开启，其余交由 ADB。',
        '不要用国行软件商店更新海外/Google 应用，以免重置后台权限。',
        '部分国行 OnePlus/realme 存在海外区域锁；内置小布 AI 与硬件频段限制无法靠软件更改。',
      ],
      uiChecklist: [
        '在设置 -> 用户与账号中开启基础谷歌服务。',
        '在设置 -> 电池 -> 高级设置中关闭睡眠待机优化。',
        '为 Play 服务与前 5 个聊天/银行应用开启允许后台活动与自启动，并锁定 3 至 5 个应用。',
        "输入密码时保留安全键盘。单独检查语言和字体。",
      ],
      redZoneNote: '切勿移除 com.oplus.athena、com.oplus.battery 或 com.finshell.wallet。',
    },
    'xiaomi-hyperos': {
      summary: "HyperOS 1 / 2 / 3. 检查系统版本、车辆和连接。ADB 无法补充缺失的系统组件。",
      adbPrereq: '需在开发者选项同时打开 USB 调试与 USB 调试（安全设置），后者需登录小米账号并插有可用 SIM 卡。',
      androidAutoNote: "检查系统版本、车辆和连接。ADB 无法补充缺失的系统组件。",
      hardLimits: [
        "检查系统版本、车辆和连接。ADB 无法补充缺失的系统组件。",
        '系统菜单仅中英文，可通过 MoreLocale 2 切换第三方与 Google 应用语言。',
        '解锁 Bootloader 限制极严且会影响银行与数字证件风控。',
        '内置小爱/HyperAI 及缺失的海外 5G/4G 物理频段无法靠软件修改。',
      ],
      uiChecklist: [
        '在更多设置 -> 账号与同步中开启基础谷歌服务，再从小米商店安装 Google Play。',
        '为核心应用开启自启动、省电设为无限制、最近任务加锁，并在手机管家加速设置中将锁屏清理缓存与断网设为“从不”。',
        '在授权与撤销中撤回 msa 与 System Daemon，关闭系统应用个性化推荐。',
        "输入密码时保留安全键盘。单独检查语言和字体。",
      ],
      redZoneNote: '触碰 com.miui.securitycenter、com.xiaomi.finddevice 或 com.miui.powerkeeper 存在卡米重启风险。',
    },
    'honor-magicos': {
      summary: '荣耀 MagicOS 8 至 10 国行 Beta 配置，自带 Google Play 服务开关与应用启动管理三开关规则。',
      adbPrereq: '在开发者选项打开 USB 调试与“仅充电模式下允许 ADB 调试”。',
      androidAutoNote: "检查系统版本、车辆和连接。ADB 无法补充缺失的系统组件。",
      hardLimits: [
        'MagicOS 默认助手为 YOYO，切换为 Google/Gemini 后 AI 会回读校验是否生效。',
        '内置 YOYO AI、画圈搜索、国际版 WearOS、eSIM 与缺失的 5G/4G 物理频段仍受限制。',
      ],
      uiChecklist: [
        '在设置 -> 账号/应用中打开 Google Play 服务，并从荣耀应用市场安装 Play 商店。',
        '在应用启动管理中关闭自动管理，全部开启自启动、关联启动与后台活动。',
        '在电池 -> 更多电池设置开启休眠时保持网络连接，并在多任务锁定 3 至 5 个聊天应用。',
        "输入密码时保留安全键盘。单独检查语言和字体。",
      ],
      redZoneNote: '保留 com.hihonor.iaware、com.huawei.powergenie、com.hihonor.systemmanager 与 com.hihonor.wallet。',
    },
    'generic-aosp': {
      summary: '面向努比亚、红魔 MyOS、中兴、联想 ZUI、魅族 Flyme AIOS 及新款国行机型的通用安全 Android 模式。',
      adbPrereq: '打开开发者选项中的 USB 调试即可。通用模式不写入猜测键值也不卸载应用。',
      androidAutoNote: "检查系统版本、车辆和连接。ADB 无法补充缺失的系统组件。",
      hardLimits: [
        '仅执行一级通用 Android 策略（Doze、AppOps、待机分桶、语音检测与 Wi-Fi/BLE 优化）。',
        '仅中英界面的机型可用 MoreLocale 2 为应用切换语言。',
        '缺失的物理 5G/4G 频段无法通过软件开启。',
      ],
      uiChecklist: [
        '在系统设置中开启基础谷歌服务。',
        '为 Google Play 服务与核心聊天/银行应用开启自启动和无限制后台运行。',
        '关闭电池夜间断网选项并锁定 3 至 5 个聊天应用。',
        "输入密码时保留安全键盘。单独检查语言和字体。",
      ],
      redZoneNote: '通用模式执行零卸载策略，完整保护 Android 核心框架、Play 商店、WebView 与 NFC。',
    },
    'huawei-harmonyos-next': {
      summary: '强制安全终止：HarmonyOS NEXT 已完全移除 Android/AOSP，安卓优化脚本不适用。',
      adbPrereq: '不支持的系统：非 AOSP 架构。',
      androidAutoNote: '不支持：无 Android 框架或 Google 服务层。',
      hardLimits: [
        'HarmonyOS NEXT 无法运行 Android 应用或标准 ADB 命令。',
        'AI 检测到该系统后会立刻中止并给出清晰解释。',
        '旧版 HarmonyOS 4.x 缺少原生 GMS，单纯 ADB 无法恢复 GMS 或 Android Auto。',
      ],
      uiChecklist: [
        '安卓优化流程不适用于 HarmonyOS NEXT。',
        '请使用 HarmonyOS 原生应用管理与 AppGallery 设置。',
      ],
      redZoneNote: '检测到 HarmonyOS NEXT 时在生成任何命令前立即停止。',
    },
  },
  starSection: {
    heading: '这个工具帮到你的手机了吗？',
    body: 'CN Android Optimizer 免费且基于 MIT 开源协议。如果它帮你解决了通知延迟或省下折腾时间，欢迎在 GitHub 点一个 Star，让更多国行安卓用户找到它。',
    oemCompactBody: '免费且 MIT 开源。在 GitHub 点个 Star，帮助更多同品牌机主找到这份安全指南。',
    primaryCta: '在 GitHub 点 Star',
    secondaryCta: '反馈问题 / 参与贡献',
  },
  quickInstall: {
    dialogTitle: '10 秒快速安装',
    copiedBadge: '已自动复制安装指令',
    readyBadge: '准备安装',
    subtitle: '粘贴到你的桌面 AI 客户端中（Antigravity、Claude Code、Cursor、Codex、OpenCode、Gemini CLI）。',
    tabAi: '粘贴给 AI',
    tabNpx: 'npx 命令',
    copyAgain: '重新复制',
    copiedConfirm: '已复制',
    copyFailed: '剪贴板访问被拦截，请手动选中上方内容复制。',
    githubNote: 'MIT 开源，只读诊断且免 Root。前往 GitHub 仓库查看源码，如果对你有帮助欢迎点个 Star。',
    openGithubCta: '前往 GitHub 点 Star',
    viewFullGuide: '查看完整安装步骤',
    closeLabel: '关闭快速安装对话框',
    postCopyNudge: '有帮助？',
    postCopyStarLink: '在 GitHub 点 Star',
  },
  footer: {
    tagline: '面向全球用户的国行安卓免 Root 开源对话式 AI Skill。',
    metaLine: "MIT · 3.2.0 · Python 3.9+",
    oemGuidesHeading: '品牌指南',
    surfacesHeading: 'AI 与索引入口',
    languagesHeading: '支持语言',
    mdTwinLabel: '当前页 Markdown (.md)',
  },
};
