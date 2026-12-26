import type { OemSlug } from '@/lib/site';

export type OemStatus = 'verified' | 'beta' | 'fallback' | 'unsupported';
export type SimulatorOemId = OemSlug | 'huawei-harmonyos-next';

export interface RedZoneEntry {
  pkg: string;
  reasonKey: string;
}

export interface SafeOemTweak {
  namespace: 'system' | 'secure';
  key: string;
  safeValue: string;
  defaultValue: string;
  effect: string;
}

export interface OemTechnicalSpec {
  id: SimulatorOemId;
  slug: OemSlug | null;
  brandLabel: string;
  osLabel: string;
  osFamilyId: string;
  status: OemStatus;
  verifiedSdkMax: number | null;
  clonedAppFeature: string;
  androidAutoSystemStub: 'present' | 'varies' | 'missing' | 'unsupported';
  hasDeclarativeOemTweaks: boolean;
  probeProps: string[];
  redZonePackages: string[];
  safeOemTweaks: SafeOemTweak[];
  safeDebloatCandidates: string[];
  oemAppStores: string[];
}

export const OEM_SPECS: Record<SimulatorOemId, OemTechnicalSpec> = {
  'vivo-originos': {
    id: 'vivo-originos',
    slug: 'vivo-originos',
    brandLabel: 'vivo & iQOO',
    osLabel: 'OriginOS 4 / 5 / 6 CN',
    osFamilyId: 'vivo_originos',
    status: 'verified',
    verifiedSdkMax: 36,
    clonedAppFeature: 'App Clone',
    androidAutoSystemStub: 'present',
    hasDeclarativeOemTweaks: true,
    probeProps: [
      'ro.vivo.os.version',
      'ro.vivo.os.build.display.id',
      'ro.vivo.product.version',
    ],
    redZonePackages: [
      'com.vivo.pem',
      'com.vivo.abe',
      'com.iqoo.secure',
      'com.iqoo.powersaving',
      'com.vivo.wallet',
      'com.vivo.nfc',
      'com.vivo.pushservice',
      'com.vivo.daemonService',
      'com.bbk.updater',
      'com.vivo.appfilter',
      'com.bbk.launcher2',
      'com.vivo.permissionmanager',
    ],
    safeOemTweaks: [
      {
        namespace: 'system',
        key: 'hiboard_enabled',
        safeValue: '0',
        defaultValue: 'journal.json',
        effect: 'Disable left-swipe Jovi Home CN feed',
      },
      {
        namespace: 'system',
        key: 'vivo_keyguard_lunar_switch',
        safeValue: '0',
        defaultValue: 'journal.json',
        effect: 'Disable Chinese lunar date on lock screen',
      },
      {
        namespace: 'system',
        key: 'voicewakeup_aov_config',
        safeValue: '0',
        defaultValue: 'journal.json',
        effect: 'Disable Jovi background voice wakeup',
      },
      {
        namespace: 'system',
        key: 'vivo_jovi_power_wakeup_switch',
        safeValue: '0',
        defaultValue: 'journal.json',
        effect: 'Disable power-button Jovi trigger',
      },
    ],
    safeDebloatCandidates: [
      'com.vivo.browser',
      'com.vivo.gamecube',
      'com.vivo.space',
      'com.vivo.demoviewer',
    ],
    oemAppStores: ['com.bbk.appstore'],
  },
  'oppo-coloros': {
    id: 'oppo-coloros',
    slug: 'oppo-coloros',
    brandLabel: 'OPPO, OnePlus & realme',
    osLabel: 'ColorOS 14 to 17 CN',
    osFamilyId: 'oppo_coloros',
    status: 'beta',
    verifiedSdkMax: 36,
    clonedAppFeature: 'App Cloner',
    androidAutoSystemStub: 'varies',
    hasDeclarativeOemTweaks: false,
    probeProps: [
      'ro.build.version.oplusrom',
      'ro.build.version.opporom',
      'ro.oplus.regionmark',
      'persist.sys.oplus.region',
    ],
    redZonePackages: [
      'com.oplus.battery',
      'com.coloros.safecenter',
      'com.oplus.safecenter',
      'com.oplus.securitypermission',
      'com.heytap.mcs',
      'com.finshell.wallet',
      'com.oplus.nfc',
      'com.oplus.ota',
      'com.oplus.appdetail',
      'com.android.launcher',
      'com.oppo.launcher',
    ],
    safeOemTweaks: [],
    safeDebloatCandidates: [
      'com.heytap.browser',
      'com.nearme.gamecenter',
      'com.heytap.openid',
    ],
    oemAppStores: ['com.heytap.market', 'com.oppo.market'],
  },
  'xiaomi-hyperos': {
    id: 'xiaomi-hyperos',
    slug: 'xiaomi-hyperos',
    brandLabel: 'Xiaomi, Redmi & POCO',
    osLabel: 'HyperOS 1 / 2 / 3 CN',
    osFamilyId: 'xiaomi_hyperos',
    status: 'beta',
    verifiedSdkMax: 35,
    clonedAppFeature: 'Dual Apps',
    androidAutoSystemStub: 'missing',
    hasDeclarativeOemTweaks: false,
    probeProps: [
      'ro.miui.ui.version.name',
      'ro.mi.os.version.name',
      'persist.security.adbinput',
      'ro.miui.region',
    ],
    redZonePackages: [
      'com.xiaomi.xmsf',
      'com.miui.securitycenter',
      'com.miui.guardprovider',
      'com.miui.powerkeeper',
      'com.xiaomi.finddevice',
      'com.xiaomi.account',
      'com.miui.tsmclient',
      'com.miui.home',
      'com.mi.android.globallauncher',
      'com.miui.packageinstaller',
      'com.lbe.security.miui',
    ],
    safeOemTweaks: [],
    safeDebloatCandidates: [
      'com.miui.analytics',
      'com.miui.msa.global',
      'com.miui.daemon',
      'com.miui.yellowpage',
      'com.miui.hybrid',
      'com.miui.videoplayer',
      'com.miui.player',
    ],
    oemAppStores: ['com.xiaomi.market', 'com.xiaomi.mipicks'],
  },
  'honor-magicos': {
    id: 'honor-magicos',
    slug: 'honor-magicos',
    brandLabel: 'HONOR',
    osLabel: 'MagicOS 8 / 9 / 10 CN',
    osFamilyId: 'honor_magicos',
    status: 'beta',
    verifiedSdkMax: 35,
    clonedAppFeature: 'App Twin',
    androidAutoSystemStub: 'varies',
    hasDeclarativeOemTweaks: false,
    probeProps: ['ro.build.version.magic', 'ro.hw.country'],
    redZonePackages: [
      'com.hihonor.iaware',
      'com.huawei.powergenie',
      'com.hihonor.systemmanager',
      'com.hihonor.wallet',
      'com.hihonor.pushagent',
      'com.hihonor.android.hwouc',
      'com.hihonor.android.launcher',
      'com.huawei.android.launcher',
      'com.hihonor.securityserver',
    ],
    safeOemTweaks: [],
    safeDebloatCandidates: [
      'com.hihonor.games',
      'com.hihonor.search',
    ],
    oemAppStores: ['com.hihonor.appmarket'],
  },
  'generic-aosp': {
    id: 'generic-aosp',
    slug: 'generic-aosp',
    brandLabel: 'Nubia, RedMagic, Lenovo ZUI & Meizu',
    osLabel: 'Generic CN AOSP (Android 12 to 17)',
    osFamilyId: 'generic_aosp',
    status: 'fallback',
    verifiedSdkMax: 35,
    clonedAppFeature: 'Cloned Apps',
    androidAutoSystemStub: 'varies',
    hasDeclarativeOemTweaks: false,
    probeProps: [],
    redZonePackages: [
      'com.android.systemui',
      'com.android.settings',
      'com.android.vending',
      'com.google.android.gms',
      'com.google.android.gsf',
      'com.google.android.webview',
      'com.android.nfc',
      'com.android.se',
    ],
    safeOemTweaks: [],
    safeDebloatCandidates: [],
    oemAppStores: [],
  },
  'huawei-harmonyos-next': {
    id: 'huawei-harmonyos-next',
    slug: null,
    brandLabel: 'Huawei HarmonyOS NEXT',
    osLabel: 'HarmonyOS NEXT (Non-AOSP)',
    osFamilyId: 'huawei_harmonyos_next',
    status: 'unsupported',
    verifiedSdkMax: null,
    clonedAppFeature: 'App Twin',
    androidAutoSystemStub: 'unsupported',
    hasDeclarativeOemTweaks: false,
    probeProps: ['hw_sc.build.os.apiversion', 'ro.build.ohos.version'],
    redZonePackages: [],
    safeOemTweaks: [],
    safeDebloatCandidates: [],
    oemAppStores: [],
  },
};

export const SIMULATOR_OEM_ORDER: SimulatorOemId[] = [
  'vivo-originos',
  'oppo-coloros',
  'xiaomi-hyperos',
  'honor-magicos',
  'generic-aosp',
  'huawei-harmonyos-next',
];

export const CORE_ECOSYSTEM = {
  bankingAndPayments: [
    'PayPal',
    'Revolut',
    'Wise',
    'Chase',
    'HSBC',
    'Monzo',
    'N26',
    'Nubank',
    'DBS',
    'GPay / PhonePe',
    'DANA',
    'GCash',
    'Vietcombank',
    'MoMo',
  ],
  globalMessaging: [
    'WhatsApp',
    'Telegram',
    'Signal',
    'Messenger',
    'Gmail',
    'Outlook',
    'Microsoft Teams',
    'Slack',
    'Discord',
    'LINE',
    'KakaoTalk',
    'Zalo',
  ],
  wearablesAndEv: [
    'Garmin',
    'Amazfit / Zepp',
    'Galaxy Wearable',
    'Mi Fitness',
    'Huawei Health',
    'COROS',
    'Fitbit',
    'Tesla',
    'BYD',
    'VinFast',
  ],
};
