import type { LocaleDictionary } from '../types';

export const id: LocaleDictionary = {
  meta: {
    title: 'CN Android Optimizer: Optimalkan HP ROM China Cukup lewat Chat AI',
    description: "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. Hanya baca. Tinjau sebelum menerapkan.",
    ogSubtitle: 'Skill AI global tanpa root untuk HP Android China impor, pasang dalam 10 detik',
  },
  nav: {
    prompts: 'Contoh Chat',
    install: 'Instal',
    oems: 'HP Didukung',
    safety: 'Keamanan',
    faq: 'FAQ',
    github: 'GitHub',
    starShort: 'Bintang',
    starAria: 'Beri bintang cn-android-optimizer di GitHub',
    languageLabel: 'Bahasa',
    menuLabel: 'Buka menu navigasi',
  },
  statusLabels: {
    verified: 'Terverifikasi',
    beta: 'Beta',
    fallback: 'Fallback AOSP',
    unsupported: 'Tidak didukung',
  },
  hero: {
    eyebrow: 'Skill Agen AI Open-Source Global',
    headline: 'Berbenah HP Android China impor cukup dengan chat ke AI.',
    subhead:
      "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. Hanya baca. Tinjau sebelum menerapkan.",
    primaryCta: 'Pasang dalam 10 Detik',
    secondaryCta: 'Lihat Contoh Chat',
    chatCardHeader: 'Dari obrolan biasa ke perbaikan aman terverifikasi',
    chatCardBadge: "ADB · Hanya baca",
    userSaysLabel: 'Anda cukup bilang ke AI',
    userSaysQuote:
      '"HP vivo China saya telat menerima notifikasi WhatsApp dan bank serta boros baterai semalaman. Bantu perbaiki dengan aman."',
    specRows: [
      {
        step: '01',
        label: 'Pemeriksaan hanya-baca',
        value: 'Mengecek kondisi HP lebih dulu tanpa mengubah satu pun pengaturan',
        status: 'NOL UBAHAN',
      },
      {
        step: '02',
        label: 'Persetujuan bahasa sederhana',
        value: 'Menjelaskan apa yang perlu diperbaiki lalu menunggu persetujuan Anda',
        status: 'ANDA PUTUSKAN',
      },
      {
        step: '03',
        label: "Riwayat perubahan",
        value: "Nilai awal dicatat dan diperiksa setelah pemulihan.",
        status: "LOG",
      },
      {
        step: '04',
        label: 'Keluar aman untuk Bank & ID Digital',
        value: "Matikan debug dan pulihkan keamanan sebelum menguji aplikasi bank.",
        status: 'TERVERIFIKASI',
      },
    ],
    specFooter: 'Bisa memakai kabel USB, Debugging Nirkabel Android 11+ di Wi-Fi tepercaya (AI menawarkan memasang ADB), atau tanpa PC sama sekali di Mode Tanpa PC.',
  },
  pageActions: {
    groupLabel: 'Tindakan halaman dan AI desktop',
    copyMarkdown: 'Salin Markdown',
    viewMarkdown: 'Lihat .md',
    copyUrl: 'Salin URL',
    openInAi: 'Buka di AI Desktop',
    desktopOnlyNote:
      'Khusus aplikasi AI desktop. Chat web (chatgpt.com, claude.ai, gemini.google.com) tidak bisa memasang skill atau menjalankan USB/ADB.',
    openAntigravity: 'Antigravity Desktop',
    openClaudeDesktop: 'Claude Desktop (Code)',
    openCursorDesktop: 'Cursor Desktop',
    openCodexDesktop: 'Codex / ChatGPT Desktop',
    copyAgentPrompt: 'Salin pesan untuk agen desktop lain',
    share: 'Bagikan',
    copiedMarkdown: 'Markdown berhasil disalin ke papan klip.',
    copiedUrl: 'URL kanonis berhasil disalin.',
    copiedAgentPrompt: 'Pesan disalin. Tempelkan ke aplikasi AI desktop Anda.',
    openingDesktopHint:
      'Membuka aplikasi desktop dan menyalin pesan cadangan. Jika tidak terbuka, pasang aplikasi desktop atau tempel ke agen lokal Anda.',
    copyFailed: 'Akses papan klip diblokir. Salin teks di bawah secara manual.',
    manualCopyLabel: 'Teks salin manual',
  },
  promptsSection: {
    heading: 'Cukup ceritakan ke AI apa yang mengganggu di HP Anda.',
    subhead:
      'Chat dalam bahasa apa pun. AI menjawab dengan bahasa sehari-hari, menyesuaikan nama menu HP Anda, dan mengurus teknisnya otomatis. Klik untuk menyalin.',
    copyPrompt: 'Salin Pesan',
    copiedPrompt: 'Pesan disalin.',
    items: [
      {
        id: 'notifications',
        category: 'Notifikasi telat / terlewat',
        prompt:
          'HP vivo China saya tidak memunculkan notifikasi WhatsApp, Telegram, atau bank sampai aplikasinya dibuka.',
      },
      {
        id: 'voice',
        category: 'Suara, Gemini & Android Auto',
        prompt:
          'Pencarian suara Google Maps dan Gemini tidak mendengar mikrofon saya di HP maupun di mobil lewat Android Auto.',
      },
      {
        id: 'battery',
        category: 'Baterai boros semalaman & iklan China',
        prompt:
          'Redmi saya berkurang 15% semalaman dan memunculkan iklan China. Bantu bersihkan dengan aman.',
      },
      {
        id: 'play',
        category: 'Play Store, bahasa & font tebal',
        prompt:
          'Atur Google Play Store dengan benar, hentikan toko aplikasi China membajak tautan, dan perbaiki bahasa serta font tebal.',
      },
      {
        id: 'nopc',
        category: 'Tanpa kabel USB / Tanpa PC',
        prompt:
          'Saya memakai HP OPPO ColorOS China dan tidak punya kabel komputer. Beri saya daftar langkah langsung di Pengaturan HP.',
      },
      {
        id: 'undo',
        category: "Riwayat perubahan",
        prompt:
          "Rollback. Simpan folder sesi untuk memulihkan pengaturan pada ponsel dan versi yang sama. Data dan perubahan manual perlu dipulihkan terpisah.",
      },
    ],
  },
  installSection: {
    eyebrow: 'Pasang dalam 10 Detik',
    heading: 'Pasang tanpa perlu membuka terminal.',
    subhead: 'Pilih cara termudah bagi Anda. Setelah terpasang, cukup chat seperti biasa.',
    option1Badge: 'Opsi 1 · Termudah (Tanpa Terminal)',
    option1Title: 'Tempel satu kalimat ke chat agen AI Anda',
    option1Desc:
      'Berjalan di Antigravity, Claude Code, Cursor, OpenAI Codex CLI, OpenCode, dan Gemini CLI. AI Anda akan memasangnya otomatis lalu mulai memandu.',
    option1Button: 'Salin Kalimat Instalasi',
    option1Copied: 'Kalimat disalin.',
    option2Badge: 'Opsi 2 · Satu Perintah',
    option2Title: 'Deteksi otomatis dan pasang ke semua agen AI',
    option2Desc: 'Menggunakan skills.sh untuk menautkan skill secara global dalam satu langkah.',
    option2Button: 'Salin Perintah',
    option2Copied: 'Perintah disalin.',
    option3Toggle: 'Opsi 3: Clone GitHub manual, unduh ZIP, atau detail developer',
    option3Desc: 'Ingin menaruh folder secara manual? Pilih agen AI di bawah untuk menyalin skrip.',
    zipWarningTitle: 'Mengunduh file ZIP dari GitHub?',
    zipWarningBody:
      'GitHub menamai folder hasil ekstrak sebagai cn-android-optimizer-main. Ubah namanya menjadi cn-android-optimizer agar SKILL.md berada langsung di cn-android-optimizer/SKILL.md.',
    unixTab: 'macOS / Linux',
    windowsTab: 'Windows PowerShell',
    copySnippet: 'Salin Skrip Manual',
    copiedSnippet: 'Skrip disalin.',
    prereqHeading: 'Tentang USB, Debugging Nirkabel & ADB',
    autoAdbNote:
      'Anda tidak perlu memasang ADB lebih dulu. Saat mulai chat, AI akan menawarkan memasang Android Platform-Tools otomatis jika belum ada, mendukung kabel USB maupun Debugging Nirkabel Android 11+ di Wi-Fi rumah tepercaya (tidak pernah memakai adb tcpip 5555 lama), atau langsung beralih ke Mode Tanpa PC.',
    onDeviceNote:
      'Tanpa kabel USB, ponsel Android 11+ di Wi-Fi tepercaya dapat tersambung lewat Debugging Nirkabel (adb pair dan adb connect; pengikatan serial perangkat keras ro.serialno menjaga verify dan rollback tetap berjalan meski port berubah setelah restart), atau gunakan daftar cek ponsel tanpa PC. Periksa lagi setelah pembaruan OTA.',
  },
  definition: {
    heading: 'Cara kerja dalam 4 langkah transparan.',
    passage:
      "CN Android Optimizer 3.2.0 (MIT, Python 3.9+). Tinjau sebelum menerapkan. Nilai awal dicatat dan diperiksa setelah pemulihan. Pengaturan global dan Doze dapat memengaruhi profil lain. Cadangkan dahulu. Pemulihan data serta kompatibilitas bank dan NFC tidak dijamin.",
    howItWorksHeading: 'Apa yang terjadi setelah Anda mengirim pesan',
    howItWorksSteps: [
      {
        step: '01',
        title: 'Anda ceritakan masalahnya',
        detail: 'AI menanyakan apakah ingin optimasi via kabel USB atau Debugging Nirkabel Android 11+ di Wi-Fi tepercaya (menawarkan instal adb), atau daftar cek manual di ponsel.',
      },
      {
        step: '02',
        title: 'Cek kesehatan hanya-baca',
        detail: 'Belum ada yang diubah. AI memeriksa kondisi HP dan menampilkan ringkasan jelas bagian yang perlu diperbaiki.',
      },
      {
        step: '03',
        title: "Tinjau sebelum menerapkan",
        detail: "Nilai awal dicatat dan diperiksa setelah pemulihan.",
      },
      {
        step: '04',
        title: 'Checklist singkat & keluar aman',
        detail: "Matikan debug dan pulihkan keamanan sebelum menguji aplikasi bank.",
      },
    ],
    specs: [
      { value: '0 Root', label: "Hanya baca", detail: "Tinjau sebelum menerapkan" },
      { value: '10 Detik', label: 'Tanpa Terminal', detail: 'Tempel 1 kalimat ke chat agen AI' },
      { value: "LOG", label: "Riwayat perubahan", detail: "Nilai awal dicatat dan diperiksa setelah pemulihan." },
      { value: "ADB", label: "Hanya pilihan Anda", detail: "Hanya baca" },
    ],
  },
  simulator: {
    eyebrow: 'Pemeriksa HP & Pembuat Pesan AI',
    heading: 'Cek merek HP Anda dan buat pesan siap tempel untuk AI.',
    subhead:
      'Pilih merek dan centang kendala Anda. Lihat batasan jujur, aplikasi sistem yang dilindungi, dan salin pesan untuk AI (atau beralih ke CLI developer).',
    selectOemLabel: '1. Pilih merek HP Anda',
    workflowLabel: '2. Pilih cara perbaikan',
    workflowAi: 'Tanya AI (Termudah)',
    workflowNoPc: 'Checklist Tanpa PC',
    workflowCli: 'CLI Developer',
    cliPlatformUnix: 'macOS / Linux',
    cliPlatformWindows: 'Windows PowerShell',
    issuesLabel: '3. Centang yang ingin diperbaiki',
    issues: {
      notifications: 'Notifikasi WhatsApp, Telegram, atau bank telat',
      voice: 'Mikrofon Google Maps / Gemini & Android Auto',
      batteryAds: 'Baterai boros semalaman & iklan/bloatware China',
      playLinks: 'Google Play Store & toko China membajak tautan',
      localeFonts: 'Bahasa aplikasi (MoreLocale 2), font tebal & Secure Keyboard',
      gps: 'GPS Google Maps meleset di kota',
      wirelessAdb: 'Gunakan Debugging Nirkabel Android 11+ di Wi-Fi tepercaya (tanpa kabel USB)',
      noCable: 'Saya tidak punya kabel USB atau PC (beri langkah di HP saja)',
    },
    aiPromptHeading: 'Pesan siap tempel untuk Agen AI Anda',
    aiPromptTemplate:
      'Saya memakai HP China {brand} ({os}). Gunakan cn-android-optimizer untuk membantu memperbaiki secara aman: {issues}. Jelaskan dengan bahasa sederhana, minta persetujuan sebelum mengubah apa pun, dan jaga aplikasi bank serta update OTA tetap aman.',
    aiPromptWirelessNote:
      'Saya ingin tersambung lewat Debugging Nirkabel Android 11+ di Wi-Fi rumah tepercaya saya (adb pair dan adb connect, tanpa kabel USB).',
    aiPromptNoCableNote: 'Saya tidak punya PC atau kabel USB, jadi gunakan Mode Tanpa PC.',
    copyPrompt: 'Salin Pesan untuk AI',
    copiedPrompt: 'Pesan disalin.',
    modeLabel: 'Mode Optimasi',
    flagsLabel: 'Flag CLI Opsional',
    modes: {
      focused: "focused (Hanya pilihan Anda)",
      balanced: "balanced (M3 + M7)",
      notifications: 'notifications (Hanya M3)',
      battery: "battery (Saran saja)",
      voice: 'voice (Hanya M6 suara)',
      all: 'all (M1 + M2 + M3 + M6 + M7)',
    },
    flagLabels: {
      fixVoice: '--fix-voice (Suara Gemini / Maps)',
      fixPlayLinks: '--fix-play-links (Arahkan ke Play Store)',
      fixGps: '--fix-gps (Akurasi GPS Maps)',
      grantMoreLocale2: '--grant-morelocale2 (Bahasa aplikasi)',
      debloatSafe: "--debloat-safe + --recovery-record",
      oemTweaks: '--oem-tweaks (Kunci OEM terverifikasi)',
    },
    adbPrereqHeading: 'Catatan USB / ADB Nirkabel Merek Ini',
    clonedAppHeading: 'Menu Aplikasi Kloning',
    androidAutoHeading: 'Fakta Android Auto',
    hardLimitsHeading: 'Batasan Jujur (Tanpa Janji Palsu)',
    redZoneHeading: 'Paket Sistem Dilindungi (Tidak Pernah Disentuh)',
    commandsHeading: 'Alur CLI Developer (Probe -> Plan -> Apply -> Rollback)',
    noPcHeading: 'Daftar Langkah di HP (Tanpa Komputer)',
    unsupportedHeading: 'Penghentian Keras: OS Non-AOSP',
    copyCommand: 'Salin Perintah',
    copiedCommand: 'Perintah disalin.',
    openFullGuide: 'Buka Panduan Lengkap HP Ini',
  },
  oemTable: {
    heading: 'Merek HP China yang Didukung & Status Nyata',
    colOem: 'Merek',
    colOs: 'Keluarga ROM China',
    colStatus: 'Status',
    colClone: 'Kloning App',
    colAa: 'Stub Android Auto',
    colGuide: 'Panduan Lengkap',
    aaValues: {
      present: 'Stub SYSTEM tersedia (OriginOS 5/6)',
      varies: 'Bervariasi per build (dicek langsung)',
      missing: 'Tanpa stub SYSTEM di ROM China',
      unsupported: 'Non-AOSP (Tidak didukung)',
    },
    readGuide: 'Lihat panduan',
    unsupportedLabel: 'Stop keras',
  },
  modulesSection: {
    heading: 'Tujuh kemampuan yang diatur AI secara otomatis.',
    subhead: 'Anda tidak perlu menghafal perintah. AI hanya mengaktifkan perbaikan yang benar-benar dibutuhkan HP Anda.',
    featuredTag: 'Paling Sering Diminta',
    items: [
      {
        code: 'M3',
        title: 'Notifikasi Instan, Smartwatch & Aplikasi Kloning',
        summary:
          "Uji pesan dan panggilan terpisah. Ulangi setelah mulai ulang.",
        flags: '--mode balanced | --keep-apps | *#*#426#*#*',
      },
      {
        code: 'M6',
        title: 'Suara, Gemini & Android Auto (Bila Diminta)',
        summary:
          "Periksa versi, mobil dan koneksi. ADB tidak menambah komponen sistem yang hilang.",
        flags: '--fix-voice | --mode voice | --grant-assistant-personal-perms',
      },
      {
        code: 'M1',
        title: 'Google Play Store & Tautan Toko',
        summary: "Uji tautan web dan toko. Pertahankan pembaruan toko.",
        flags: '--fix-play-links',
      },
      {
        code: 'M2',
        title: 'Bahasa Aplikasi, Font Tebal & Keyboard',
        summary:
          "Pertahankan papan ketik aman untuk kata sandi. Periksa bahasa dan font.",
        flags: '--grant-morelocale2',
      },
      {
        code: 'M4',
        title: 'Pembersihan Aman Bloatware & Iklan China',
        summary: "Penghapusan perlu persetujuan. Toko bawaan tetap ada. Penghapusan otomatis memerlukan catatan pemulihan versi ini.",
        flags: '--debloat-safe | --debloat-pkgs',
      },
      {
        code: 'M5',
        title: 'Akurasi GPS, VoLTE/5G & Cek Kunci Wilayah',
        summary: 'Meningkatkan kunci GPS perkotaan di Google Maps dan membedakan VoLTE perangkat lunak dari pita 5G/4G perangkat keras.',
        flags: '--fix-gps',
      },
      {
        code: 'M7',
        title: 'Diagnostik Baterai Nyata & Riset OWASP LLM01',
        summary: 'Membaca statistik baterai asli di unit Anda dan memvalidasi solusi ROM baru melalui daftar izin JSON ketat.',
        flags: '--mode battery | check_freshness.py | validate_actions.py',
      },
    ],
  },
  safetySection: {
    eyebrow: 'Aman Sejak Desain',
    heading: "Tinjau sebelum menerapkan",
    subhead: "Cadangkan dahulu. Pemulihan data serta kompatibilitas bank dan NFC tidak dijamin.",
    steps: [
      {
        number: '01',
        title: 'Periksa dulu, tidak pernah menebak',
        detail: 'Membaca daftar aplikasi, izin, dan pengaturan asli sebelum mengusulkan perbaikan.',
      },
      {
        number: '02',
        title: 'Kunci Sistem Red-Zone',
        detail:
          'Memblokir sentuhan pada pengelola daya inti (com.vivo.pem, com.miui.securitycenter, com.oplus.battery, com.hihonor.iaware), launcher, Play Store, WebView, dan dompet NFC.',
      },
      {
        number: '03',
        title: "User 0 · Doze",
        detail: "Pengaturan global dan Doze dapat memengaruhi profil lain.",
      },
      {
        number: '04',
        title: 'Verifikasi Read-Back Langsung',
        detail: "Nilai awal dicatat dan diperiksa setelah pemulihan.",
      },
      {
        number: '05',
        title: 'Privasi Global & Gerbang Keluar Bank / eID',
        detail: "Matikan debug dan pulihkan keamanan sebelum menguji aplikasi bank.",
      },
    ],
    ecosystemHeading: 'Ekosistem Aplikasi Global Terpasang',
    ecosystemSubhead: 'Mendukung bank, dompet digital, pesan, jam pintar, dan kunci EV seluruh dunia. Cukup sebut bank lokal Anda di chat untuk melindunginya.',
    bankingLabel: 'Perbankan & Dompet Global',
    globalMessagingLabel: 'Pesan & Kerja Global',
    wearablesLabel: 'Smartwatch & Kunci Mobil EV',
  },
  faqSection: {
    heading: 'Pertanyaan Umum, Jawaban Jelas',
    subhead: 'Semua hal penting bagi pengguna non-teknis dan mesin penjawab AI.',
    items: [
      {
        question: 'Apakah saya harus paham terminal atau coding untuk memakai CN Android Optimizer?',
        answer:
          'Tidak. Tempel satu kalimat ke Antigravity, Claude Code, Cursor, Codex CLI, OpenCode, atau Gemini CLI untuk memasang skill, lalu chat dengan bahasa biasa. AI akan menawarkan memasang adb otomatis untuk kabel USB atau Debugging Nirkabel Android 11+ di Wi-Fi tepercaya, atau memberi panduan tanpa PC.',
      },
      {
        question: 'Apakah ini merusak data, aplikasi bank, ID digital, atau pembaruan OTA?',
        answer:
          "Cadangkan dahulu. Pemulihan data serta kompatibilitas bank dan NFC tidak dijamin. Matikan debug dan pulihkan keamanan sebelum menguji aplikasi bank.",
      },
      {
        question: 'Bisakah ADB mengaktifkan Android Auto di Xiaomi HyperOS ROM China?',
        answer:
          "Periksa versi, mobil dan koneksi. ADB tidak menambah komponen sistem yang hilang.",
      },
      {
        question: 'Bagaimana jika saya tidak punya kabel USB atau tidak mau menyambung ke PC?',
        answer:
          'Di Android 11+ pada Wi-Fi rumah tepercaya, Anda bisa menyambung tanpa kabel lewat Debugging Nirkabel (adb pair dan adb connect; pengikatan serial perangkat keras menjaga verify dan rollback tetap berfungsi meski port berubah setelah restart, dan adb tcpip 5555 lama tidak pernah dipakai). Jika tanpa PC, gunakan panduan manual ponsel lalu periksa lagi setelah pembaruan OTA.',
      },
      {
        question: 'Mengapa Huawei HarmonyOS NEXT tidak didukung?',
        answer:
          'HarmonyOS NEXT menghapus Android/AOSP dan perangkat ADB standar. AI mendeteksinya otomatis lalu berhenti dengan penjelasan jelas.',
      },
      {
        question: 'Bagaimana cara membatalkan semua perubahan nanti?',
        answer:
          "Simpan folder sesi untuk memulihkan pengaturan pada ponsel dan versi yang sama. Data dan perubahan manual perlu dipulihkan terpisah. Nilai awal dicatat dan diperiksa setelah pemulihan.",
      },
    ],
  },
  oemPage: {
    breadcrumbHome: 'Beranda',
    breadcrumbOems: 'HP Didukung',
    titleTemplate: 'Panduan Optimasi Aman Tanpa Root {brand} ({os})',
    descriptionTemplate:
      'Pengaturan lewat AI dengan bahasa biasa, catatan USB, daftar Red-Zone dilindungi, batasan jujur, dan panduan manual untuk {brand} ({os}).',
    verifiedSdkLabel: 'Terverifikasi hingga Android SDK',
    clonedFeatureLabel: 'Menu Aplikasi Kloning',
    adbPrereqTitle: 'Catatan USB / ADB Nirkabel Merek',
    hardLimitsTitle: 'Batasan Jujur (Baca Dulu)',
    redZoneTitle: 'Daftar Paket Sistem Red-Zone Dilindungi',
    redZoneSubtitle: "Cadangkan dahulu. Pemulihan data serta kompatibilitas bank dan NFC tidak dijamin.",
    safeTweaksTitle: 'Kunci OEM Aman Terverifikasi (--oem-tweaks)',
    safeTweaksColKey: 'Kunci Pengaturan',
    safeTweaksColSafe: 'Nilai Aman',
    safeTweaksColRollback: "Riwayat perubahan",
    safeTweaksColEffect: 'Efek',
    debloatTitle: "--debloat-safe + --recovery-record",
    debloatNote: "Penghapusan perlu persetujuan. Toko bawaan tetap ada. Penghapusan otomatis memerlukan catatan pemulihan versi ini.",
    cliTitle: 'Referensi CLI Developer (Opsional)',
    uiChecklistTitle: 'Daftar Langkah Langsung di HP',
    exitGateTitle: 'Pengingat Keluar Aman untuk Bank & ID Digital',
    exitGateBody: "Matikan debug dan pulihkan keamanan sebelum menguji aplikasi bank.",
    otherOemsTitle: 'Merek HP Didukung Lainnya',
    backHome: 'Kembali ke Ringkasan',
  },
  oems: {
    'vivo-originos': {
      summary: "OriginOS 4 / 5 / 6. Tinjau sebelum menerapkan. Pengaturan global dan Doze dapat memengaruhi profil lain.",
      adbPrereq: "设置 → 系统管理 → 开发者选项 → USB 调试. Matikan debug dan pulihkan keamanan sebelum menguji aplikasi bank.",
      androidAutoNote: "Periksa versi, mobil dan koneksi. ADB tidak menambah komponen sistem yang hilang.",
      hardLimits: [
        "Cadangkan dahulu. Pemulihan data serta kompatibilitas bank dan NFC tidak dijamin.",
        'Jovi/OriginOS AI, Circle to Search, Google Timeline, WearOS global, dan eSIM tetap terbatas pada ROM China.',
        'Pita 5G/4G fisik yang absen (Eropa B20, Amerika Utara B12/B71, atau 5G n77/n78) tidak bisa dibuka lewat perangkat lunak.',
      ],
      uiChecklist: [
        'Matikan Sleep standby optimization di Pengaturan -> Baterai.',
        'Untuk Play Services, Google, Gemini, chat, dan bank: aktifkan konsumsi daya latar belakang tinggi, Autostart, Associated startup, dan kunci 3 sampai 5 aplikasi di Recents.',
        "Pertahankan papan ketik aman untuk kata sandi. Periksa bahasa dan font.",
        'Ubah font sistem ke Roboto atau Noto Sans jika aksen huruf tebal tampil rusak.',
        "Uji tautan web dan toko. Pertahankan pembaruan toko.",
      ],
      redZoneNote: 'Mematikan com.vivo.pem merusak Play Store dan kontrol suhu; com.vivo.wallet dan com.vivo.nfc menangani kunci mobil NFC (Tesla, BYD, VinFast, BMW).',
    },
    'oppo-coloros': {
      summary: 'Profil Beta untuk OPPO, OnePlus, dan realme di ColorOS 14 hingga 17 CN. Wajib mengaktifkan Disable permission monitoring di mode USB.',
      adbPrereq: 'Aktifkan USB Debugging dan Disable permission monitoring di Opsi Pengembang.',
      androidAutoNote: "Periksa versi, mobil dan koneksi. ADB tidak menambah komponen sistem yang hilang.",
      hardLimits: [
        'Sebagian build ColorOS CN membatasi Autostart UI hingga 5 aplikasi; pilih 5 terpenting lalu sisanya ditangani ADB.',
        'Jangan perbarui aplikasi Google lewat App Market China agar izin latar belakang tidak tereset.',
        'Beberapa unit OnePlus/realme China memiliki kunci wilayah; Breeno AI dan pita fisik 5G/4G tidak berubah lewat perangkat lunak.',
      ],
      uiChecklist: [
        'Aktifkan Layanan Google Dasar di Pengguna & akun.',
        'Matikan optimasi siaga tidur di Baterai -> Pengaturan lanjutan.',
        'Izinkan aktivitas latar belakang dan auto-launch untuk Play Services serta 5 aplikasi utama lalu kunci di Recents.',
        "Pertahankan papan ketik aman untuk kata sandi. Periksa bahasa dan font.",
      ],
      redZoneNote: 'Jangan hapus com.oplus.athena, com.oplus.battery, atau com.finshell.wallet.',
    },
    'xiaomi-hyperos': {
      summary: "HyperOS 1 / 2 / 3. Periksa versi, mobil dan koneksi. ADB tidak menambah komponen sistem yang hilang.",
      adbPrereq: 'Aktifkan USB debugging dan USB debugging (Security settings) dengan Akun Mi serta kartu SIM aktif.',
      androidAutoNote: "Periksa versi, mobil dan koneksi. ADB tidak menambah komponen sistem yang hilang.",
      hardLimits: [
        "Periksa versi, mobil dan koneksi. ADB tidak menambah komponen sistem yang hilang.",
        'Menu sistem hanya bahasa Mandarin dan Inggris; MoreLocale 2 melokalkan aplikasi pihak ketiga dan Google.',
        'Unlock bootloader dibatasi ketat dan berdampak ke bank serta ID digital.',
        'HyperAI/XiaoAI dan pita 5G/4G fisik yang absen tidak dapat dibuka lewat perangkat lunak.',
      ],
      uiChecklist: [
        'Aktifkan Basic Google Services lalu pasang Play Store dari GetApps.',
        'Aktifkan Autostart, Battery saver -> No restrictions, kunci di Recents, dan pada Security -> Boost speed atur hapus cache serta matikan data saat terkunci ke Never.',
        'Cabut msa dan System Daemon serta matikan rekomendasi di aplikasi sistem.',
        "Pertahankan papan ketik aman untuk kata sandi. Periksa bahasa dan font.",
      ],
      redZoneNote: 'Menghapus com.miui.securitycenter, com.xiaomi.finddevice, atau com.miui.powerkeeper berisiko bootloop.',
    },
    'honor-magicos': {
      summary: 'Profil Beta untuk HONOR MagicOS 8 hingga 10 CN dengan sakelar Google Play Services bawaan dan aturan 3 sakelar.',
      adbPrereq: 'Aktifkan USB debugging dan Allow ADB debugging in charging only mode.',
      androidAutoNote: "Periksa versi, mobil dan koneksi. ADB tidak menambah komponen sistem yang hilang.",
      hardLimits: [
        'MagicOS CN memakai YOYO bawaan; AI memeriksa baca-ulang saat beralih ke Google/Gemini.',
        'YOYO AI, Circle to Search, WearOS global, eSIM, dan pita fisik 5G/4G tetap terbatas.',
      ],
      uiChecklist: [
        'Aktifkan Google Play Services lalu pasang Play Store dari HONOR App Market.',
        'Di App launch matikan Manage automatically dan aktifkan ketiga sakelar manual.',
        'Aktifkan Stay connected when device sleeps dan kunci 3 sampai 5 chat di Recents.',
        "Pertahankan papan ketik aman untuk kata sandi. Periksa bahasa dan font.",
      ],
      redZoneNote: 'Pertahankan com.hihonor.iaware, com.huawei.powergenie, com.hihonor.systemmanager, dan com.hihonor.wallet.',
    },
    'generic-aosp': {
      summary: 'Profil standar aman untuk Nubia, RedMagic MyOS, ZTE, Lenovo ZUI, Meizu Flyme AIOS, dan model China baru.',
      adbPrereq: 'Aktifkan USB Debugging di Opsi Pengembang. Tanpa kunci OEM spekulatif atau pencopotan paket.',
      androidAutoNote: "Periksa versi, mobil dan koneksi. ADB tidak menambah komponen sistem yang hilang.",
      hardLimits: [
        'Hanya menjalankan perintah standar Android Tingkat-1 (Doze, AppOps, bucket, suara, Wi-Fi/BLE).',
        'Build Inggris/Mandarin memakai MoreLocale 2 untuk bahasa aplikasi.',
        'Pita fisik 5G/4G yang absen tidak bisa ditambah lewat perangkat lunak.',
      ],
      uiChecklist: [
        'Aktifkan Google Basic Services di Pengaturan.',
        'Izinkan Autostart dan latar belakang tanpa batas untuk Play Services, chat, dan bank.',
        'Matikan pemutusan jaringan saat tidur lalu kunci 3 sampai 5 chat di Recents.',
        "Pertahankan papan ketik aman untuk kata sandi. Periksa bahasa dan font.",
      ],
      redZoneNote: 'Mode fallback melakukan nol pencopotan dan melindungi seluruh inti Android, Play Store, WebView, dan NFC.',
    },
    'huawei-harmonyos-next': {
      summary: 'Penghentian Keras: HarmonyOS NEXT menghapus Android/AOSP sepenuhnya.',
      adbPrereq: 'OS Tidak Didukung: arsitektur non-AOSP.',
      androidAutoNote: 'Tidak didukung: tanpa Android maupun Google Mobile Services.',
      hardLimits: [
        'HarmonyOS NEXT tidak mendukung perintah Android ADB.',
        'AI mendeteksi otomatis lalu berhenti dengan penjelasan jelas.',
        'HarmonyOS 4.x tanpa GMS bawaan; ADB saja tidak memulihkan GMS atau Android Auto.',
      ],
      uiChecklist: [
        'Alur Android ADB tidak berlaku untuk HarmonyOS NEXT.',
        'Gunakan pengaturan bawaan HarmonyOS dan AppGallery.',
      ],
      redZoneNote: 'Eksekusi berhenti sebelum membuat perintah apa pun.',
    },
  },
  starSection: {
    heading: 'Apakah panduan ini membantu HP Anda?',
    body: 'CN Android Optimizer gratis dan open source (MIT). Jika menghemat waktu atau memperbaiki notifikasi Anda, memberi satu bintang di GitHub hanya butuh dua detik dan membantu pengguna lain menemukannya.',
    oemCompactBody: 'Gratis dan open source (MIT). Satu bintang di GitHub membantu pengguna merek ini menemukan panduan aman tanpa root.',
    primaryCta: 'Beri bintang di GitHub',
    secondaryCta: 'Laporkan masalah / Kontribusi',
  },
  quickInstall: {
    dialogTitle: 'Pasang cepat dalam 10 detik',
    copiedBadge: 'Perintah sudah disalin',
    readyBadge: 'Siap dipasang',
    subtitle: 'Tempel ke agen AI desktop Anda (Antigravity, Claude Code, Cursor, Codex, OpenCode, atau Gemini CLI).',
    tabAi: 'Tempel ke AI',
    tabNpx: 'Perintah npx',
    copyAgain: 'Salin lagi',
    copiedConfirm: 'Tersalin',
    copyFailed: 'Akses clipboard diblokir. Pilih dan salin teks di atas secara manual.',
    githubNote: 'Open source MIT, pemeriksaan baca-saja, tanpa root. Buka GitHub untuk melihat kode dan beri bintang jika bermanfaat.',
    openGithubCta: 'Buka GitHub & beri bintang',
    viewFullGuide: 'Lihat panduan lengkap di bawah',
    closeLabel: 'Tutup dialog pemasangan cepat',
    postCopyNudge: 'Bermanfaat?',
    postCopyStarLink: 'Beri bintang di GitHub',
  },
  footer: {
    tagline: 'Skill AI open-source berbahasa sederhana untuk HP Android China impor di seluruh dunia.',
    metaLine: "MIT · 3.2.0 · Python 3.9+",
    oemGuidesHeading: 'Panduan Merek HP',
    surfacesHeading: 'Permukaan AI & Penemuan',
    languagesHeading: 'Bahasa',
    mdTwinLabel: 'Markdown Halaman (.md)',
  },
};
