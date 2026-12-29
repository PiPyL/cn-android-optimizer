import type { LocaleDictionary } from '../types';

export const ar: LocaleDictionary = {
  meta: {
    title: 'CN Android Optimizer: حسّن هاتفك الأندرويد الصيني بمجرد المحادثة',
    description: "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. فحص للقراءة فقط. راجع قبل التطبيق.",
    ogSubtitle: 'مهارة ذكاء اصطناعي عالمية بدون روت لهواتف أندرويد الصينية في 10 ثوانٍ',
  },
  nav: {
    prompts: 'أمثلة الطلبات',
    install: 'التثبيت',
    oems: 'الهواتف',
    safety: 'الأمان',
    faq: 'الأسئلة',
    github: 'GitHub',
    starShort: 'نجمة',
    starAria: 'امنح مستودع cn-android-optimizer نجمة على GitHub',
    languageLabel: 'اللغة',
    menuLabel: 'فتح قائمة التنقل',
  },
  statusLabels: {
    verified: 'مُتحقق منه',
    beta: 'تجريبي',
    fallback: 'وضع AOSP العام',
    unsupported: 'غير مدعوم',
  },
  hero: {
    eyebrow: 'مهارة مفتوحة المصدر لوكلاء الذكاء الاصطناعي',
    headline: 'أصلح هاتفك الأندرويد الصيني المستورد بمجرد التحدث مع الذكاء الاصطناعي.',
    subhead:
      "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. فحص للقراءة فقط. راجع قبل التطبيق.",
    primaryCta: 'التثبيت في 10 ثوانٍ',
    secondaryCta: 'استعراض أمثلة الطلبات',
    chatCardHeader: 'من محادثة عادية إلى خطوات آمنة ومُتحقق منها',
    chatCardBadge: "ADB · فحص للقراءة فقط",
    userSaysLabel: 'يكفي أن تقول للذكاء الاصطناعي',
    userSaysQuote:
      '"هاتفي vivo الصيني يؤخر إشعارات واتساب والبنوك ويستنزف البطارية ليلًا. ساعدني في إصلاحه بأمان."',
    specRows: [
      {
        step: '01',
        label: 'فحص صحي للقراءة فقط',
        value: 'يفحص هاتفك أولًا دون تغيير أي إعداد واحد',
        status: 'صفر تعديلات',
      },
      {
        step: '02',
        label: 'شرح مبسط وموافقتك أولًا',
        value: 'يوضح بلغة بسيطة ما يحتاج للإصلاح وينتظر موافقتك',
        status: 'قرارك أولًا',
      },
      {
        step: '03',
        label: "سجل التغييرات",
        value: "يحفظ القيم الأصلية ويتحقق منها بعد الاستعادة.",
        status: "LOG",
      },
      {
        step: '04',
        label: 'خروج آمن للبنوك والهوية الرقمية',
        value: "أوقف تصحيح الأخطاء وأعد إعدادات الأمان قبل اختبار التطبيقات المصرفية.",
        status: 'مُتحقق منه',
      },
    ],
    specFooter: 'يعمل عبر كابل USB أو التصحيح اللاسلكي Android 11+ على شبكة Wi-Fi موثوقة (يعرض الذكاء الاصطناعي تثبيت ADB تلقائيًا) أو بدون حاسوب نهائيًا في الوضع اليدوي.',
  },
  pageActions: {
    groupLabel: 'إجراءات الصفحة وتطبيقات الذكاء الاصطناعي للحاسوب',
    copyMarkdown: 'نسخ Markdown',
    viewMarkdown: 'عرض .md',
    copyUrl: 'نسخ الرابط',
    openInAi: 'فتح في تطبيق AI للحاسوب',
    desktopOnlyNote:
      'لتطبيقات سطح المكتب فقط. الدردشة عبر الويب (chatgpt.com وclaude.ai وgemini.google.com) لا تثبت المهارات ولا تشغل USB/ADB.',
    openAntigravity: 'Antigravity Desktop',
    openClaudeDesktop: 'Claude Desktop (Code)',
    openCursorDesktop: 'Cursor Desktop',
    openCodexDesktop: 'Codex / ChatGPT Desktop',
    copyAgentPrompt: 'نسخ الأمر لوكلاء سطح المكتب الآخرين',
    share: 'مشاركة',
    copiedMarkdown: 'تم نسخ محتوى Markdown إلى الحافظة.',
    copiedUrl: 'تم نسخ الرابط الأساسي.',
    copiedAgentPrompt: 'تم نسخ الأمر. الصقه داخل تطبيق الذكاء الاصطناعي على الحاسوب.',
    openingDesktopHint:
      'جارٍ فتح تطبيق سطح المكتب ونسخ الأمر احتياطيًا. إذا لم يُفتح شيء، ثبّت التطبيق أو الصق الأمر في وكيلك المحلي.',
    copyFailed: 'تعذر الوصول إلى الحافظة. انسخ النص أدناه يدويًا.',
    manualCopyLabel: 'نص النسخ اليدوي',
  },
  promptsSection: {
    heading: 'أخبر الذكاء الاصطناعي بما يزعجك في هاتفك فقط.',
    subhead:
      'تحدث بأي لغة. يجيبك بلغة بسيطة ويطابق أسماء القوائم على هاتفك ويتولى الجانب التقني تلقائيًا. انقر على أي مثال للنسخ.',
    copyPrompt: 'نسخ الرسالة',
    copiedPrompt: 'تم نسخ الرسالة.',
    items: [
      {
        id: 'notifications',
        category: 'تأخر أو ضياع الإشعارات',
        prompt:
          'هاتفي vivo الصيني لا يُظهر إشعارات واتساب وتيليجرام والبنوك حتى أفتح التطبيقات بنفسي.',
      },
      {
        id: 'voice',
        category: 'الصوت وGemini وAndroid Auto',
        prompt:
          'البحث الصوتي في خرائط Google وGemini لا يسمع الميكروفون على هاتفي أو في السيارة عبر Android Auto.',
      },
      {
        id: 'battery',
        category: 'استنزاف البطارية ليلًا والإعلانات الصينية',
        prompt:
          'هاتفي Redmi يفقد 15% من البطارية ليلًا ويعرض إعلانات صينية. ساعدني في تنظيفه بأمان.',
      },
      {
        id: 'play',
        category: 'متجر Play واللغة والخطوط العريضة',
        prompt:
          'اضبط متجر Google Play بشكل سليم، وامنع المتجر الصيني من خطف الروابط، وأصلح لغة التطبيقات والخطوط.',
      },
      {
        id: 'nopc',
        category: 'بدون كابل USB / بدون حاسوب',
        prompt:
          'لدي هاتف OPPO ColorOS صيني ولا أملك كابل حاسوب. أعطني قائمة خطوات يدوية مباشرة على الهاتف.',
      },
      {
        id: 'undo',
        category: "سجل التغييرات",
        prompt:
          "Rollback. احتفظ بمجلد الجلسة لاستعادة الإعدادات على الهاتف والإصدار نفسيهما. تحتاج البيانات والتغييرات اليدوية إلى استعادة منفصلة.",
      },
    ],
  },
  installSection: {
    eyebrow: 'التثبيت في 10 ثوانٍ',
    heading: 'ثبّت المهارة دون فتح سطر الأوامر.',
    subhead: 'اختر الطريقة الأسهل لك، ثم اكتب مشكلتك في المحادثة كالمعتاد.',
    option1Badge: 'الخيار 1 · الأسهل (بدون طرفية)',
    option1Title: 'الصق جملة واحدة في محادثة وكيل الذكاء الاصطناعي',
    option1Desc:
      'يعمل مع Antigravity وClaude Code وCursor وOpenAI Codex CLI وOpenCode وGemini CLI. يثبّت الوكيل المهارة تلقائيًا ويبدأ بإرشادك.',
    option1Button: 'نسخ جملة التثبيت',
    option1Copied: 'تم نسخ جملة التثبيت.',
    option2Badge: 'الخيار 2 · أمر واحد',
    option2Title: 'يكتشف وكلاء الذكاء الاصطناعي ويثبت لهم تلقائيًا',
    option2Desc: 'يعمل عبر skills.sh ويربط المهارة عالميًا في خطوة واحدة.',
    option2Button: 'نسخ الأمر',
    option2Copied: 'تم نسخ الأمر.',
    option3Toggle: 'الخيار 3: استنساخ يدوي من GitHub أو تحميل ZIP أو متطلبات المطورين',
    option3Desc: 'تفضل التثبيت اليدوي؟ اختر وكيلك أدناه لنسخ السكربت المباشر.',
    zipWarningTitle: 'هل تحمّل ملف ZIP من GitHub؟',
    zipWarningBody:
      'يسمّي GitHub المجلد المستخرج cn-android-optimizer-main. أعد تسميته إلى cn-android-optimizer بحيث يكون SKILL.md مباشرة داخل cn-android-optimizer/SKILL.md.',
    unixTab: 'macOS / Linux',
    windowsTab: 'Windows PowerShell',
    copySnippet: 'نسخ السكربت اليدوي',
    copiedSnippet: 'تم نسخ السكربت.',
    prereqHeading: 'حول USB والتصحيح اللاسلكي وADB',
    autoAdbNote:
      'لا تحتاج لتثبيت ADB مسبقًا. عند بدء المحادثة يعرض الوكيل تثبيت Android Platform-Tools تلقائيًا إذا لم يكن موجودًا، ويدعم كابل USB أو التصحيح اللاسلكي Android 11+ عبر شبكة Wi-Fi منزلية موثوقة (بدون adb tcpip 5555 القديم)، أو ينتقل فورًا للوضع اليدوي بدون حاسوب.',
    onDeviceNote:
      'بدون كابل USB يمكن لأجهزة Android 11+ على Wi-Fi موثوقة الاتصال عبر التصحيح اللاسلكي (adb pair وadb connect مع ربط ro.serialno بحيث يستمر verify وrollback بعد تغير المنفذ عقب إعادة التشغيل)، أو استخدام دليل الهاتف اليدوي. كرر الفحص بعد تحديث OTA.',
  },
  definition: {
    heading: 'كيف تعمل عبر 4 خطوات واضحة.',
    passage:
      "CN Android Optimizer 3.2.0 (MIT, Python 3.9+). راجع قبل التطبيق. يحفظ القيم الأصلية ويتحقق منها بعد الاستعادة. قد تؤثر الإعدادات العامة وDoze في ملفات أخرى. أنشئ نسخة احتياطية. لا يمكن ضمان استعادة البيانات أو توافق التطبيقات المصرفية وNFC.",
    howItWorksHeading: 'ماذا يحدث فور إرسال رسالتك',
    howItWorksSteps: [
      {
        step: '01',
        title: 'تصف المشكلة بلغتك',
        detail: 'يسألك الوكيل إن كنت تفضل التحسين عبر كابل USB أو التصحيح اللاسلكي Android 11+ على Wi-Fi موثوقة (ويعرض تثبيت adb) أو قائمة يدوية على الهاتف فقط.',
      },
      {
        step: '02',
        title: 'فحص صحي للقراءة فقط',
        detail: 'لا يُغيَّر شيء بعد. يفحص الوكيل هاتفك ويعرض ملخصًا واضحًا لما يحتاج فعليًا للإصلاح.',
      },
      {
        step: '03',
        title: "راجع قبل التطبيق",
        detail: "يحفظ القيم الأصلية ويتحقق منها بعد الاستعادة.",
      },
      {
        step: '04',
        title: 'قائمة قصيرة وخروج آمن',
        detail: "أوقف تصحيح الأخطاء وأعد إعدادات الأمان قبل اختبار التطبيقات المصرفية.",
      },
    ],
    specs: [
      { value: '0 Root', label: "فحص للقراءة فقط", detail: "راجع قبل التطبيق" },
      { value: '10 ثوانٍ', label: 'بدون طرفية', detail: 'الصق جملة واحدة لوكيلك فقط' },
      { value: "LOG", label: "سجل التغييرات", detail: "يحفظ القيم الأصلية ويتحقق منها بعد الاستعادة." },
      { value: "ADB", label: "المحدد فقط", detail: "فحص للقراءة فقط" },
    ],
  },
  simulator: {
    eyebrow: 'فاحص الهاتف ومنشئ رسالة الذكاء الاصطناعي',
    heading: 'تحقق من علامة هاتفك وأنشئ رسالة جاهزة للصق في الذكاء الاصطناعي.',
    subhead:
      'اختر علامتك وحدد ما يزعجك لتشاهد القيود الحقيقية والحزم المحمية وتنسخ الرسالة المناسبة لوكيلك (أو انتقل لوضع سطر الأوامر للمطورين).',
    selectOemLabel: '1. اختر علامة هاتفك',
    workflowLabel: '2. اختر طريقة التنفيذ',
    workflowAi: 'اسأل الذكاء الاصطناعي (الأسهل)',
    workflowNoPc: 'قائمة يدوية بدون حاسوب',
    workflowCli: 'سطر الأوامر للمطورين',
    cliPlatformUnix: 'macOS / Linux',
    cliPlatformWindows: 'Windows PowerShell',
    issuesLabel: '3. حدد ما تريد إصلاحه',
    issues: {
      notifications: 'تأخر إشعارات واتساب وتيليجرام أو البنوك',
      voice: 'ميكروفون خرائط Google وGemini وAndroid Auto',
      batteryAds: 'استنزاف البطارية ليلًا والإعلانات الصينية',
      playLinks: 'ضبط متجر Play ومنع المتجر الصيني من خطف الروابط',
      localeFonts: 'لغة التطبيقات (MoreLocale 2) والخطوط ولوحة المفاتيح الآمنة',
      gps: 'عدم دقة GPS في خرائط Google داخل المدن',
      wirelessAdb: 'استخدام التصحيح اللاسلكي Android 11+ على Wi-Fi موثوقة (بدون كابل USB)',
      noCable: 'ليس لدي كابل USB أو حاسوب (أعطني خطوات على الهاتف فقط)',
    },
    aiPromptHeading: 'رسالة جاهزة للصق في وكيل الذكاء الاصطناعي',
    aiPromptTemplate:
      'لدي هاتف صيني {brand} ({os}). استخدم cn-android-optimizer لمساعدتي في إصلاح ما يلي بأمان: {issues}. اشرح كل شيء بلغة بسيطة، واطلب موافقتي قبل أي تغيير، وحافظ على سلامة تطبيقات البنوك وتحديثات OTA.',
    aiPromptWirelessNote:
      'أريد الاتصال عبر التصحيح اللاسلكي Android 11+ على شبكة Wi-Fi المنزلية الموثوقة (adb pair وadb connect بدون كابل USB).',
    aiPromptNoCableNote: 'لا أملك حاسوبًا أو كابل USB، استخدم الوضع اليدوي بدون حاسوب.',
    copyPrompt: 'نسخ الرسالة للذكاء الاصطناعي',
    copiedPrompt: 'تم نسخ الرسالة.',
    modeLabel: 'وضع التحسين',
    flagsLabel: 'خيارات CLI',
    modes: {
      focused: "focused (المحدد فقط)",
      balanced: "balanced (M3 + M7)",
      notifications: 'notifications (M3 فقط)',
      battery: "battery (نصائح فقط)",
      voice: 'voice (M6 للصوت فقط)',
      all: 'all (M1 + M2 + M3 + M6 + M7)',
    },
    flagLabels: {
      fixVoice: '--fix-voice (صوت Gemini والخرائط)',
      fixPlayLinks: '--fix-play-links (توجيه الروابط إلى Play Store)',
      fixGps: '--fix-gps (دقة GPS في الخرائط)',
      grantMoreLocale2: '--grant-morelocale2 (لغة التطبيقات)',
      debloatSafe: "--debloat-safe + --recovery-record",
      oemTweaks: '--oem-tweaks (مفاتيح OEM الموثقة)',
    },
    adbPrereqHeading: 'ملاحظة USB / التصحيح اللاسلكي ADB لهذه الشركة',
    clonedAppHeading: 'قائمة استنساخ التطبيقات',
    androidAutoHeading: 'واقع دعم Android Auto',
    hardLimitsHeading: 'القيود الحقيقية بصراحة',
    redZoneHeading: 'حزم النظام المحمية (لا تُمس أبدًا)',
    commandsHeading: 'مسار أوامر المطورين (فحص -> خطة -> تطبيق -> استعادة)',
    noPcHeading: 'قائمة الضبط خطوة بخطوة على الهاتف (بدون حاسوب)',
    unsupportedHeading: 'توقف إلزامي: نظام غير AOSP',
    copyCommand: 'نسخ الأوامر',
    copiedCommand: 'تم نسخ الأوامر.',
    openFullGuide: 'فتح الدليل الكامل لهذه الشركة',
  },
  oemTable: {
    heading: 'العلامات الصينية المدعومة والحالة الفعلية',
    colOem: 'العلامة',
    colOs: 'عائلة النظام الصيني',
    colStatus: 'الحالة',
    colClone: 'استنساخ التطبيقات',
    colAa: 'دعم Android Auto',
    colGuide: 'الدليل الكامل',
    aaValues: {
      present: 'مكون SYSTEM متوفر (OriginOS 5/6)',
      varies: 'يختلف حسب الإصدار (فحص مباشر)',
      missing: 'بدون مكون SYSTEM في النسخة الصينية',
      unsupported: 'غير AOSP (غير مدعوم)',
    },
    readGuide: 'عرض الدليل',
    unsupportedLabel: 'توقف',
  },
  modulesSection: {
    heading: 'سبع قدرات يديرها الذكاء الاصطناعي تلقائيًا في الخلفية.',
    subhead: 'لا حاجة لحفظ أي أوامر؛ يفعّل الوكيل ما يثبت الفحص المباشر احتياجه فقط.',
    featuredTag: 'الأكثر طلبًا',
    items: [
      {
        code: 'M3',
        title: 'الإشعارات الفورية والساعات الذكية والتطبيقات المستنسخة',
        summary:
          "اختبر الرسائل والمكالمات بشكل منفصل ثم أعد الاختبار بعد إعادة التشغيل.",
        flags: '--mode balanced | --keep-apps | *#*#426#*#*',
      },
      {
        code: 'M6',
        title: 'الصوت وGemini وAndroid Auto (عند الطلب)',
        summary:
          "تحقق من الإصدار والسيارة والاتصال. لا يضيف ADB مكونات النظام المفقودة.",
        flags: '--fix-voice | --mode voice | --grant-assistant-personal-perms',
      },
      {
        code: 'M1',
        title: 'متجر Google Play وتوجيه الروابط',
        summary: "اختبر روابط الويب والمتجر وأبقِ التحديثات مفعلة.",
        flags: '--fix-play-links',
      },
      {
        code: 'M2',
        title: 'لغة التطبيقات والخطوط العريضة ولوحة المفاتيح',
        summary:
          "احتفظ بلوحة المفاتيح الآمنة لكلمات المرور وراجع اللغة والخطوط.",
        flags: '--grant-morelocale2',
      },
      {
        code: 'M4',
        title: 'تنظيف آمن للبرامج الزائدة والإعلانات الصينية',
        summary: "يتطلب الحذف موافقة ويُحفظ المتجر الأصلي. يتطلب الحذف التلقائي سجل استعادة لهذا الإصدار.",
        flags: '--debloat-safe | --debloat-pkgs',
      },
      {
        code: 'M5',
        title: 'دقة GPS وVoLTE/5G وفحص قفل المنطقة',
        summary: 'يحسن إشارة GPS داخل المدن ويوضح الفرق بين VoLTE البرمجي ونقص ترددات 5G/4G المادية.',
        flags: '--fix-gps',
      },
      {
        code: 'M7',
        title: 'تحليل البطارية الفعلي وبحث OWASP LLM01',
        summary: 'يقرأ استهلاك البطارية الحقيقي على جهازك ويتحقق من حلول الأنظمة الجديدة عبر قواعد JSON صارمة.',
        flags: '--mode battery | check_freshness.py | validate_actions.py',
      },
    ],
  },
  safetySection: {
    eyebrow: 'آمن بالتصميم',
    heading: "راجع قبل التطبيق",
    subhead: "أنشئ نسخة احتياطية. لا يمكن ضمان استعادة البيانات أو توافق التطبيقات المصرفية وNFC.",
    steps: [
      {
        number: '01',
        title: 'يفحص أولًا ولا يخمن أبدًا',
        detail: 'يقرأ التطبيقات والأذونات والإعدادات الحقيقية قبل اقتراح أي تعديل.',
      },
      {
        number: '02',
        title: 'قفل Red-Zone لحزم النظام',
        detail:
          'يمنع المساس بمديري الطاقة (com.vivo.pem وcom.miui.securitycenter وcom.oplus.battery وcom.hihonor.iaware) واللانشر ومتجر Play وWebView ومحافظ NFC.',
      },
      {
        number: '03',
        title: "User 0 · Doze",
        detail: "قد تؤثر الإعدادات العامة وDoze في ملفات أخرى.",
      },
      {
        number: '04',
        title: 'تحقق Read-Back مباشر',
        detail: "يحفظ القيم الأصلية ويتحقق منها بعد الاستعادة.",
      },
      {
        number: '05',
        title: 'خصوصية عالمية وخروج آمن للبنوك والهوية الرقمية',
        detail: "أوقف تصحيح الأخطاء وأعد إعدادات الأمان قبل اختبار التطبيقات المصرفية.",
      },
    ],
    ecosystemHeading: 'منظومة تطبيقات عالمية مدمجة',
    ecosystemSubhead: 'جاهزة للبنوك والمحافظ والمراسلة والساعات ومفاتيح السيارات حول العالم؛ يكفي ذكر اسم بنكك المحلي في المحادثة لحمايته.',
    bankingLabel: 'البنوك والمحافظ العالمية',
    globalMessagingLabel: 'تطبيقات المراسلة والعمل',
    wearablesLabel: 'الساعات الذكية ومفاتيح السيارات',
  },
  faqSection: {
    heading: 'الأسئلة الشائعة بإجابات واضحة',
    subhead: 'كل ما يحتاج المستخدم غير التقني ومحركات الإجابة بالذكاء الاصطناعي معرفته.',
    items: [
      {
        question: 'هل أحتاج لمعرفة سطر الأوامر أو البرمجة لاستخدام CN Android Optimizer؟',
        answer:
          'لا. الصق جملة واحدة في Antigravity أو Claude Code أو Cursor أو Codex CLI أو OpenCode أو Gemini CLI لتثبيت المهارة، ثم تحدث بلغتك حول ما يزعجك. يعرض الوكيل تثبيت adb تلقائيًا للعمل عبر كابل USB أو التصحيح اللاسلكي Android 11+ على Wi-Fi موثوقة، أو يمنحك قائمة يدوية بدون حاسوب.',
      },
      {
        question: 'هل يؤثر ذلك على بياناتي أو تطبيقات البنوك أو الهوية الرقمية أو تحديثات OTA؟',
        answer:
          "أنشئ نسخة احتياطية. لا يمكن ضمان استعادة البيانات أو توافق التطبيقات المصرفية وNFC. أوقف تصحيح الأخطاء وأعد إعدادات الأمان قبل اختبار التطبيقات المصرفية.",
      },
      {
        question: 'هل يستطيع ADB تفعيل Android Auto على Xiaomi HyperOS الصيني؟',
        answer:
          "تحقق من الإصدار والسيارة والاتصال. لا يضيف ADB مكونات النظام المفقودة.",
      },
      {
        question: 'ماذا لو لم يكن لدي كابل USB أو لا أريد توصيل الهاتف بالحاسوب؟',
        answer:
          'على Android 11+ عبر شبكة Wi-Fi منزلية موثوقة يمكنك الاتصال بدون كابل عبر التصحيح اللاسلكي (adb pair وadb connect، ومع ربط الرقم التسلسلي يستمر verify وrollback بعد تغير المنفذ عقب إعادة التشغيل ولا يُستخدم adb tcpip 5555 القديم أبدًا). وإلا استخدم قائمة الهاتف اليدوية بدون حاسوب وكرر الفحص بعد تحديث OTA.',
      },
      {
        question: 'لماذا لا يُدعم Huawei HarmonyOS NEXT؟',
        answer:
          'أزال HarmonyOS NEXT نظام Android/AOSP وأدوات ADB القياسية. يكتشفه الوكيل تلقائيًا ويتوقف مع توضيح صريح.',
      },
      {
        question: 'كيف أتراجع عن كل التغييرات لاحقًا؟',
        answer:
          "احتفظ بمجلد الجلسة لاستعادة الإعدادات على الهاتف والإصدار نفسيهما. تحتاج البيانات والتغييرات اليدوية إلى استعادة منفصلة. يحفظ القيم الأصلية ويتحقق منها بعد الاستعادة.",
      },
    ],
  },
  oemPage: {
    breadcrumbHome: 'الرئيسية',
    breadcrumbOems: 'الهواتف',
    titleTemplate: 'دليل التحسين الآمن بدون روت لهواتف {brand} ({os})',
    descriptionTemplate:
      'إعداد عبر الذكاء الاصطناعي بلغة بسيطة، متطلبات USB، قائمة Red-Zone المحمية، القيود الحقيقية والقائمة اليدوية لهواتف {brand} ({os}).',
    verifiedSdkLabel: 'مُتحقق حتى Android SDK',
    clonedFeatureLabel: 'قائمة استنساخ التطبيقات',
    adbPrereqTitle: 'ملاحظات USB / التصحيح اللاسلكي ADB للشركة',
    hardLimitsTitle: 'القيود الحقيقية (اقرأ أولًا)',
    redZoneTitle: 'قائمة حزم النظام المحمية Red-Zone',
    redZoneSubtitle: "أنشئ نسخة احتياطية. لا يمكن ضمان استعادة البيانات أو توافق التطبيقات المصرفية وNFC.",
    safeTweaksTitle: 'مفاتيح OEM الآمنة الموثقة (--oem-tweaks)',
    safeTweaksColKey: 'المفتاح',
    safeTweaksColSafe: 'القيمة الآمنة',
    safeTweaksColRollback: "سجل التغييرات",
    safeTweaksColEffect: 'الأثر',
    debloatTitle: "--debloat-safe + --recovery-record",
    debloatNote: "يتطلب الحذف موافقة ويُحفظ المتجر الأصلي. يتطلب الحذف التلقائي سجل استعادة لهذا الإصدار.",
    cliTitle: 'مرجع سطر الأوامر للمطورين (اختياري)',
    uiChecklistTitle: 'قائمة الخطوات اليدوية على الهاتف',
    exitGateTitle: 'تذكير الخروج الآمن للبنوك والهوية الرقمية',
    exitGateBody: "أوقف تصحيح الأخطاء وأعد إعدادات الأمان قبل اختبار التطبيقات المصرفية.",
    otherOemsTitle: 'علامات الهواتف الأخرى المدعومة',
    backHome: 'العودة إلى النظرة العامة',
  },
  oems: {
    'vivo-originos': {
      summary: "OriginOS 4 / 5 / 6. راجع قبل التطبيق. قد تؤثر الإعدادات العامة وDoze في ملفات أخرى.",
      adbPrereq: "设置 → 系统管理 → 开发者选项 → USB 调试. أوقف تصحيح الأخطاء وأعد إعدادات الأمان قبل اختبار التطبيقات المصرفية.",
      androidAutoNote: "تحقق من الإصدار والسيارة والاتصال. لا يضيف ADB مكونات النظام المفقودة.",
      hardLimits: [
        "أنشئ نسخة احتياطية. لا يمكن ضمان استعادة البيانات أو توافق التطبيقات المصرفية وNFC.",
        'Jovi/OriginOS AI وCircle to Search وGoogle Timeline وWearOS العالمية وeSIM تبقى مقيدة بالنظام الصيني.',
        'ترددات 5G/4G المادية الناقصة (أوروبا B20، أمريكا الشمالية B12/B71، أو 5G n77/n78) لا تُفتح برمجيًا.',
      ],
      uiChecklist: [
        'أوقف تحسين السكون الليلي في إعدادات البطارية.',
        'لتطبيقات Play Services وGoogle وGemini والدردشة والبنوك: فعّل الاستهلاك العالي في الخلفية والتشغيل التلقائي والتشغيل المرتبط وثبّت 3 إلى 5 تطبيقات في الأخيرة.',
        "احتفظ بلوحة المفاتيح الآمنة لكلمات المرور وراجع اللغة والخطوط.",
        'بدّل خط النظام إلى Roboto أو Noto Sans عند تشوه الخطوط العريضة.',
        "اختبر روابط الويب والمتجر وأبقِ التحديثات مفعلة.",
      ],
      redZoneNote: 'تعطيل com.vivo.pem يقطع اتصال Google Play والتحكم الحراري، وcom.vivo.wallet وcom.vivo.nfc مسؤولان عن مفاتيح NFC (Tesla وBYD وVinFast وBMW).',
    },
    'oppo-coloros': {
      summary: 'ملف تجريبي لهواتف OPPO وOnePlus وrealme بنظام ColorOS 14 إلى 17 الصيني. يتطلب تعطيل مراقبة الأذونات في وضع USB.',
      adbPrereq: 'فعّل تصحيح USB وتعطيل مراقبة الأذونات في خيارات المطور.',
      androidAutoNote: "تحقق من الإصدار والسيارة والاتصال. لا يضيف ADB مكونات النظام المفقودة.",
      hardLimits: [
        'بعض إصدارات ColorOS الصينية تحد التشغيل التلقائي اليدوي بخمسة تطبيقات؛ اختر أهم 5 والباقي عبر ADB.',
        'لا تحدّث تطبيقات Google من App Market الصيني لتجنب إعادة ضبط الأذونات.',
        'قد تواجه بعض وحدات OnePlus/realme قفل منطقة؛ Breeno AI وترددات 5G/4G المادية لا تتغير برمجيًا.',
      ],
      uiChecklist: [
        'فعّل خدمات Google الأساسية من المستخدمون والحسابات.',
        'أوقف تحسين السكون الليلي في البطارية -> الإعدادات المتقدمة.',
        'اسمح بالخلفية والتشغيل التلقائي لـ Play Services وأهم 5 تطبيقات وثبّتها في الأخيرة.',
        "احتفظ بلوحة المفاتيح الآمنة لكلمات المرور وراجع اللغة والخطوط.",
      ],
      redZoneNote: 'لا تحذف com.oplus.athena أو com.oplus.battery أو com.finshell.wallet.',
    },
    'xiaomi-hyperos': {
      summary: "HyperOS 1 / 2 / 3. تحقق من الإصدار والسيارة والاتصال. لا يضيف ADB مكونات النظام المفقودة.",
      adbPrereq: 'فعّل تصحيح USB وتصحيح USB (إعدادات الأمان) مع حساب Mi وشريحة SIM نشطة.',
      androidAutoNote: "تحقق من الإصدار والسيارة والاتصال. لا يضيف ADB مكونات النظام المفقودة.",
      hardLimits: [
        "تحقق من الإصدار والسيارة والاتصال. لا يضيف ADB مكونات النظام المفقودة.",
        'قوائم النظام بالصينية والإنجليزية فقط؛ يعرّب MoreLocale 2 تطبيقات الطرف الثالث وGoogle.',
        'فتح البوتلودر مقيد ويؤثر على البنوك والهوية الرقمية.',
        'HyperAI/XiaoAI وترددات 5G/4G المادية لا تُعدل برمجيًا.',
      ],
      uiChecklist: [
        'فعّل خدمات Google الأساسية وثبّت Play Store من GetApps.',
        'فعّل التشغيل التلقائي وبدون قيود للبطارية والقفل في الأخيرة، واضبط مسح الكاش وقطع البيانات عند القفل على أبدًا.',
        'اسحب صلاحية msa وSystem Daemon وأوقف التوصيات في تطبيقات النظام.',
        "احتفظ بلوحة المفاتيح الآمنة لكلمات المرور وراجع اللغة والخطوط.",
      ],
      redZoneNote: 'إزالة com.miui.securitycenter أو com.xiaomi.finddevice أو com.miui.powerkeeper قد تسبب حلقة إقلاع.',
    },
    'honor-magicos': {
      summary: 'ملف تجريبي لهواتف HONOR MagicOS 8 إلى 10 الصينية مع مفتاح Google Play Services وقاعدة المفاتيح الثلاثة.',
      adbPrereq: 'فعّل تصحيح USB والسماح بتصحيح ADB في وضع الشحن فقط.',
      androidAutoNote: "تحقق من الإصدار والسيارة والاتصال. لا يضيف ADB مكونات النظام المفقودة.",
      hardLimits: [
        'يعتمد MagicOS YOYO افتراضيًا؛ يتحقق الوكيل من ثبات التبديل إلى Google/Gemini.',
        'YOYO AI وCircle to Search وWearOS العالمية وeSIM وترددات 5G/4G المادية تبقى مقيدة.',
      ],
      uiChecklist: [
        'فعّل خدمات Google Play وثبّت Play Store من HONOR App Market.',
        'في تشغيل التطبيقات أوقف الإدارة التلقائية وفعّل المفاتيح الثلاثة يدويًا.',
        'فعّل البقاء متصلًا أثناء السكون وثبّت 3 إلى 5 تطبيقات في الأخيرة.',
        "احتفظ بلوحة المفاتيح الآمنة لكلمات المرور وراجع اللغة والخطوط.",
      ],
      redZoneNote: 'أبقِ com.hihonor.iaware وcom.huawei.powergenie وcom.hihonor.systemmanager وcom.hihonor.wallet.',
    },
    'generic-aosp': {
      summary: 'ملف قياسي آمن لهواتف Nubia وRedMagic MyOS وZTE وLenovo ZUI وMeizu Flyme AIOS والطرازات الصينية الحديثة.',
      adbPrereq: 'فعّل تصحيح USB في خيارات المطور. بدون مفاتيح تخمينية أو إزالة حزم.',
      androidAutoNote: "تحقق من الإصدار والسيارة والاتصال. لا يضيف ADB مكونات النظام المفقودة.",
      hardLimits: [
        'يطبق تعديلات Android القياسية من المستوى الأول فقط (Doze وAppOps والحزم والصوت وWi-Fi/BLE).',
        'الطرازات الإنجليزية/الصينية تستخدم MoreLocale 2 لتعريب التطبيقات.',
        'ترددات 5G/4G المادية الناقصة لا تضاف برمجيًا.',
      ],
      uiChecklist: [
        'فعّل خدمات Google الأساسية من الإعدادات.',
        'اسمح بالتشغيل التلقائي والعمل في الخلفية دون قيود لـ Play Services والمحادثة والبنوك.',
        'أوقف قطع الشبكة الليلي وثبّت 3 إلى 5 تطبيقات في الأخيرة.',
        "احتفظ بلوحة المفاتيح الآمنة لكلمات المرور وراجع اللغة والخطوط.",
      ],
      redZoneNote: 'لا يزيل الوضع الاحتياطي أي حزمة ويحمي نواة Android وPlay Store وWebView وNFC.',
    },
    'huawei-harmonyos-next': {
      summary: 'توقف إلزامي: أزال HarmonyOS NEXT نظام Android/AOSP بالكامل.',
      adbPrereq: 'نظام غير مدعوم: بنية غير AOSP.',
      androidAutoNote: 'غير مدعوم: بدون Android أو خدمات Google.',
      hardLimits: [
        'لا يقبل HarmonyOS NEXT أوامر Android ADB.',
        'يكتشفه الوكيل تلقائيًا ويتوقف فورًا مع تفسير واضح.',
        'HarmonyOS 4.x دون GMS أصلي؛ ADB وحده لا يعيد GMS أو Android Auto.',
      ],
      uiChecklist: [
        'خطوات Android ADB لا تنطبق على HarmonyOS NEXT.',
        'استخدم إعدادات HarmonyOS الأصلية وAppGallery.',
      ],
      redZoneNote: 'يتوقف التنفيذ قبل توليد أي أمر.',
    },
  },
  starSection: {
    heading: 'هل ساعدتك هذه الأداة في هاتفك؟',
    body: 'أداة CN Android Optimizer مجانية ومفتوحة المصدر (MIT). إذا وفرت وقتك أو أصلحت الإشعارات، فإن منح المستودع نجمة على GitHub يستغرق ثانيتين ويساعد مستخدمين آخرين على الوصول إليها.',
    oemCompactBody: 'مجانية ومفتوحة المصدر (MIT). نجمة واحدة على GitHub تساعد ملاك هذه العلامة على العثور على دليل آمن بدون روت.',
    primaryCta: 'امنح نجمة على GitHub',
    secondaryCta: 'الإبلاغ عن مشكلة / المساهمة',
  },
  quickInstall: {
    dialogTitle: 'التثبيت السريع خلال 10 ثوانٍ',
    copiedBadge: 'تم نسخ أمر التثبيت',
    readyBadge: 'جاهز للتثبيت',
    subtitle: 'الصق هذا في وكيل الذكاء الاصطناعي على سطح المكتب (Antigravity أو Claude Code أو Cursor أو Codex أو OpenCode أو Gemini CLI).',
    tabAi: 'لصق للوكيل',
    tabNpx: 'أمر npx',
    copyAgain: 'نسخ مرة أخرى',
    copiedConfirm: 'تم النسخ',
    copyFailed: 'تم حظر الحافظة. حدد النص أعلاه وانسخه يدويا.',
    githubNote: 'مفتوح المصدر MIT، فحص للقراءة فقط وبدون روت. افتح مستودع GitHub لمراجعة الشفرة ومنحه نجمة إذا أفادك.',
    openGithubCta: 'افتح GitHub وامنح نجمة',
    viewFullGuide: 'عرض الدليل الكامل أدناه',
    closeLabel: 'إغلاق نافذة التثبيت السريع',
    postCopyNudge: 'مفيد؟',
    postCopyStarLink: 'نجمة على GitHub',
  },
  footer: {
    tagline: 'مهارة ذكاء اصطناعي مفتوحة المصدر بلغة بسيطة لهواتف أندرويد الصينية حول العالم.',
    metaLine: "MIT · 3.2.0 · Python 3.9+",
    oemGuidesHeading: 'أدلة العلامات',
    surfacesHeading: 'مسارات الذكاء الاصطناعي والفهرسة',
    languagesHeading: 'اللغات',
    mdTwinLabel: 'نسخة Markdown (.md)',
  },
};
