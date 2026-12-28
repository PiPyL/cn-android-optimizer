import type { LocaleDictionary } from '../types';

export const vi: LocaleDictionary = {
  meta: {
    title: 'CN Android Optimizer: Tối Ưu Điện Thoại Nội Địa Trung Chỉ Bằng Chat AI',
    description: "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. Kiểm tra chỉ đọc. Duyệt trước khi áp dụng.",
    ogSubtitle: 'Skill AI toàn cầu không root, cài trong 10 giây cho điện thoại Android nội địa Trung',
  },
  nav: {
    prompts: 'Mẫu câu hỏi',
    install: 'Cài đặt',
    oems: 'Các hãng',
    safety: 'An toàn',
    faq: 'Hỏi đáp',
    github: 'GitHub',
    starShort: 'Tặng sao',
    starAria: 'Tặng 1 sao cho cn-android-optimizer trên GitHub',
    languageLabel: 'Ngôn ngữ',
    menuLabel: 'Mở menu điều hướng',
  },
  statusLabels: {
    verified: 'Đã kiểm chứng',
    beta: 'Thử nghiệm',
    fallback: 'Dự phòng AOSP',
    unsupported: 'Không hỗ trợ',
  },
  hero: {
    eyebrow: 'Skill AI Mã Nguồn Mở Toàn Cầu',
    headline: 'Tối ưu điện thoại Android nội địa Trung chỉ bằng cách nhắn cho AI.',
    subhead:
      "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. Kiểm tra chỉ đọc. Duyệt trước khi áp dụng.",
    primaryCta: 'Cài trong 10 giây',
    secondaryCta: 'Xem mẫu câu nhắn AI',
    chatCardHeader: 'Từ câu nói bình thường đến thao tác an toàn đã kiểm chứng',
    chatCardBadge: "ADB · Kiểm tra chỉ đọc",
    userSaysLabel: 'Bạn chỉ cần nhắn cho AI',
    userSaysQuote:
      '"Máy vivo nội địa của mình bị trễ thông báo Zalo, WhatsApp, ngân hàng và tụt pin qua đêm. Hãy giúp mình tối ưu an toàn."',
    specRows: [
      {
        step: '01',
        label: 'Kiểm tra sức khỏe chỉ đọc',
        value: 'Quét tình trạng máy trước mà chưa sửa bất kỳ cài đặt nào',
        status: 'KHÔNG GHI ĐÈ',
      },
      {
        step: '02',
        label: 'Giải thích dễ hiểu, chờ bạn duyệt',
        value: 'Chỉ rõ máy cần sửa gì bằng tiếng Việt bình thường trước khi chạy',
        status: 'BẠN QUYẾT ĐỊNH',
      },
      {
        step: '03',
        label: "Nhật ký thay đổi",
        value: "Lưu giá trị gốc và đọc lại khi hoàn tác.",
        status: "LOG",
      },
      {
        step: '04',
        label: 'Thoát an toàn cho Ngân hàng & Định danh',
        value: "Tắt gỡ lỗi và khôi phục tùy chọn bảo mật trước khi thử ứng dụng ngân hàng.",
        status: 'AN TOÀN',
      },
    ],
    specFooter: 'Chạy được cả qua cáp USB, Gỡ lỗi không dây Android 11+ trên Wi-Fi tin cậy (AI tự đề nghị cài ADB giúp bạn) lẫn không cần máy tính (Chế độ Thao tác tay).',
  },
  pageActions: {
    groupLabel: 'Thao tác trang và AI desktop',
    copyMarkdown: 'Sao chép Markdown',
    viewMarkdown: 'Xem bản .md',
    copyUrl: 'Sao chép liên kết',
    openInAi: 'Mở bằng AI Desktop',
    desktopOnlyNote:
      'Chỉ mở ứng dụng AI bản desktop. Bản web (chatgpt.com, claude.ai, gemini.google.com) không cài được skill hoặc chạy USB/ADB.',
    openAntigravity: 'Antigravity Desktop',
    openClaudeDesktop: 'Claude Desktop (Code)',
    openCursorDesktop: 'Cursor Desktop',
    openCodexDesktop: 'Codex / ChatGPT Desktop',
    copyAgentPrompt: 'Sao chép câu lệnh cho agent desktop khác',
    share: 'Chia sẻ',
    copiedMarkdown: 'Đã sao chép nội dung Markdown.',
    copiedUrl: 'Đã sao chép đường dẫn chuẩn.',
    copiedAgentPrompt: 'Đã sao chép câu lệnh. Hãy dán vào ứng dụng AI desktop.',
    openingDesktopHint:
      'Đang mở ứng dụng desktop và sao chép sẵn câu lệnh dự phòng. Nếu app không mở, hãy cài bản desktop hoặc dán vào agent trên máy.',
    copyFailed: 'Trình duyệt chặn clipboard. Hãy sao chép thủ công bên dưới.',
    manualCopyLabel: 'Nội dung sao chép thủ công',
  },
  promptsSection: {
    heading: 'Chỉ cần nói cho AI biết bạn đang khó chịu điều gì.',
    subhead:
      'Nhắn bằng bất kỳ ngôn ngữ nào. AI sẽ trả lời dễ hiểu, gọi đúng tên menu trên điện thoại của bạn và tự lo phần kỹ thuật. Bấm để sao chép mẫu ngay.',
    copyPrompt: 'Sao chép mẫu câu',
    copiedPrompt: 'Đã sao chép mẫu câu.',
    items: [
      {
        id: 'notifications',
        category: 'Trễ / mất thông báo',
        prompt:
          'Điện thoại vivo nội địa Trung của mình không hiện thông báo Zalo, WhatsApp, Telegram hay ngân hàng cho đến khi mở app.',
      },
      {
        id: 'voice',
        category: 'Giọng nói, Gemini & Android Auto',
        prompt:
          'Tìm kiếm giọng nói trên Google Maps và Gemini không nghe thấy mic trên điện thoại hoặc khi cắm Android Auto trên xe.',
      },
      {
        id: 'battery',
        category: 'Tụt pin qua đêm & quảng cáo Trung',
        prompt:
          'Máy Redmi của mình tụt 15% pin qua đêm và hay hiện quảng cáo tiếng Trung. Hãy giúp mình dọn dẹp an toàn.',
      },
      {
        id: 'play',
        category: 'CH Play, ngôn ngữ & lỗi font đậm',
        prompt:
          'Hãy cài đặt Google Play Store chuẩn, chặn chợ ứng dụng Trung Quốc cướp link tải và sửa lỗi ngôn ngữ, font chữ đậm.',
      },
      {
        id: 'nopc',
        category: 'Không có cáp USB / Không dùng PC',
        prompt:
          'Mình dùng máy OPPO ColorOS nội địa và không có cáp máy tính. Hãy đưa cho mình checklist bấm từng bước trực tiếp trên điện thoại.',
      },
      {
        id: 'undo',
        category: "Nhật ký thay đổi",
        prompt:
          "Rollback. Giữ thư mục phiên để khôi phục mục đã ghi trên đúng máy và bản dựng. Cần xử lý riêng dữ liệu ứng dụng và thay đổi thủ công.",
      },
    ],
  },
  installSection: {
    eyebrow: 'Cài Đặt Trong 10 Giây',
    heading: 'Cài đặt mà không cần đụng tới dòng lệnh.',
    subhead:
      'Chọn cách đơn giản nhất với bạn. Cài xong chỉ cần nhắn mong muốn bình thường để AI tự xử lý.',
    option1Badge: 'Cách 1 · Dễ nhất (Không cần Terminal)',
    option1Title: 'Dán đúng 1 câu vào khung chat AI của bạn',
    option1Desc:
      'Dùng cho Antigravity, Claude Code, Cursor, OpenAI Codex CLI, OpenCode hoặc Gemini CLI. Trợ lý AI sẽ tự tải skill vào đúng thư mục và bắt đầu hướng dẫn bạn.',
    option1Button: 'Sao chép câu lệnh gửi AI',
    option1Copied: 'Đã sao chép câu gửi AI.',
    option2Badge: 'Cách 2 · Một dòng lệnh duy nhất',
    option2Title: 'Tự nhận diện và cài cho mọi AI Agent trên máy',
    option2Desc: 'Chạy qua skills.sh để tự liên kết toàn cục chỉ trong một bước.',
    option2Button: 'Sao chép lệnh',
    option2Copied: 'Đã sao chép lệnh.',
    option3Toggle: 'Cách 3: Cài thủ công bằng GitHub clone, tải ZIP hoặc tùy chọn cho lập trình viên',
    option3Desc:
      'Muốn tự clone vào thư mục cụ thể? Chọn công cụ AI bên dưới để lấy lệnh cài trực tiếp.',
    zipWarningTitle: 'Lưu ý quan trọng nếu tải file ZIP từ GitHub',
    zipWarningBody:
      'GitHub tự đặt tên thư mục giải nén là cn-android-optimizer-main. Hãy đổi tên thành cn-android-optimizer để tệp SKILL.md nằm ngay tại cn-android-optimizer/SKILL.md, nếu không một số AI sẽ âm thầm bỏ qua.',
    unixTab: 'macOS / Linux',
    windowsTab: 'Windows PowerShell',
    copySnippet: 'Sao chép lệnh thủ công',
    copiedSnippet: 'Đã sao chép lệnh thủ công.',
    prereqHeading: 'Về cáp USB, Gỡ lỗi không dây & cài đặt ADB',
    autoAdbNote:
      'Bạn không cần tự cài ADB trước. Khi bắt đầu trò chuyện, AI sẽ chủ động hỏi để tự cài Android Platform-Tools giúp bạn nếu thiếu, hỗ trợ cả cáp USB lẫn Gỡ lỗi không dây Android 11+ trên Wi-Fi nhà riêng (không dùng adb tcpip 5555 cũ), hoặc chuyển ngay sang Chế độ Không cần PC.',
    onDeviceNote:
      'Không có cáp USB thì máy Android 11+ trên Wi-Fi nhà riêng có thể dùng Gỡ lỗi không dây (adb pair và adb connect; khóa theo serial phần cứng ro.serialno giúp verify/rollback vẫn chạy dù đổi cổng sau khi khởi động lại), hoặc dùng checklist bấm tay không cần PC. Đo lại sau khi cập nhật OTA.',
  },
  definition: {
    heading: 'Cách hoạt động qua 4 bước minh bạch.',
    passage:
      "CN Android Optimizer 3.1.0 (MIT, Python 3.9+). Duyệt trước khi áp dụng. Lưu giá trị gốc và đọc lại khi hoàn tác. Cài đặt toàn máy và Doze có thể ảnh hưởng hồ sơ khác. Hãy sao lưu trước. Không thể bảo đảm khôi phục dữ liệu hoặc khả năng dùng ngân hàng và NFC.",
    howItWorksHeading: 'Điều gì diễn ra ngay sau khi bạn nhắn cho AI',
    howItWorksSteps: [
      {
        step: '01',
        title: 'Bạn nêu vấn đề đang gặp',
        detail:
          'AI hỏi bạn muốn tối ưu tự động qua cáp USB hoặc Gỡ lỗi không dây Android 11+ trên Wi-Fi tin cậy (và đề nghị cài sẵn adb giúp nếu thiếu) hay chỉ cần checklist bấm trực tiếp trên điện thoại.',
      },
      {
        step: '02',
        title: 'Kiểm tra sức khỏe chỉ đọc',
        detail:
          'Chưa thay đổi gì trên máy. AI kiểm tra trạng thái thực tế và trình bày bảng tóm tắt dễ hiểu những điểm thực sự cần sửa.',
      },
      {
        step: '03',
        title: "Duyệt trước khi áp dụng",
        detail:
          "Lưu giá trị gốc và đọc lại khi hoàn tác.",
      },
      {
        step: '04',
        title: 'Checklist ngắn & thoát an toàn',
        detail:
          "Tắt gỡ lỗi và khôi phục tùy chọn bảo mật trước khi thử ứng dụng ngân hàng.",
      },
    ],
    specs: [
      { value: '0 Root', label: "Kiểm tra chỉ đọc", detail: "Duyệt trước khi áp dụng" },
      { value: '10 Giây', label: 'Không cần Terminal', detail: 'Chỉ dán 1 câu vào khung chat AI' },
      { value: "LOG", label: "Nhật ký thay đổi", detail: "Lưu giá trị gốc và đọc lại khi hoàn tác." },
      { value: "ADB", label: "Chỉ sửa mục đã chọn", detail: "Kiểm tra chỉ đọc" },
    ],
  },
  simulator: {
    eyebrow: 'Kiểm Tra Máy & Tạo Mẫu Nhắn AI',
    heading: 'Chọn hãng máy để kiểm tra giới hạn và tạo sẵn câu nhắn gửi AI.',
    subhead:
      'Chọn hãng điện thoại và tick những lỗi bạn muốn sửa. Công cụ sẽ cho biết giới hạn trung thực, gói hệ thống được bảo vệ và viết sẵn câu nhắn gửi cho AI (hoặc chuyển sang chế độ dòng lệnh cho lập trình viên).',
    selectOemLabel: '1. Chọn hãng điện thoại của bạn',
    workflowLabel: '2. Chọn cách thực hiện',
    workflowAi: 'Nhắn cho AI (Dễ nhất)',
    workflowNoPc: 'Thao tác tay (Không PC)',
    workflowCli: 'Dòng lệnh (Developer)',
    cliPlatformUnix: 'macOS / Linux',
    cliPlatformWindows: 'Windows PowerShell',
    issuesLabel: '3. Chọn những điều bạn muốn sửa',
    issues: {
      notifications: 'Trễ thông báo Zalo, WhatsApp, Telegram, ngân hàng',
      voice: 'Lỗi mic Google Maps / Gemini & Android Auto',
      batteryAds: 'Tụt pin qua đêm & quảng cáo, app rác Trung Quốc',
      playLinks: 'Cài CH Play chuẩn & chặn chợ Trung cướp link',
      localeFonts: 'Ngôn ngữ app (MoreLocale 2), lỗi font đậm & Bàn phím bảo mật',
      gps: 'Lệch vị trí GPS Google Maps trong phố',
      wirelessAdb: 'Kết nối qua Gỡ lỗi không dây Android 11+ trên Wi-Fi nhà riêng (không cần cáp USB)',
      noCable: 'Mình không có cáp USB / không dùng PC (chỉ cần hướng dẫn bấm tay)',
    },
    aiPromptHeading: 'Câu nhắn tạo sẵn (Chỉ cần sao chép và dán vào AI)',
    aiPromptTemplate:
      'Mình đang dùng điện thoại {brand} ({os}) nội địa Trung. Hãy dùng skill cn-android-optimizer giúp mình sửa an toàn các vấn đề sau: {issues}. Giải thích dễ hiểu, hỏi lại trước khi thay đổi bất kỳ gì và giữ an toàn cho app ngân hàng, VNeID và cập nhật OTA.',
    aiPromptWirelessNote:
      'Mình muốn kết nối qua Gỡ lỗi không dây Android 11+ trên Wi-Fi nhà riêng tin cậy (adb pair và adb connect, không dùng cáp USB).',
    aiPromptNoCableNote: 'Mình không có máy tính hay cáp USB, hãy dùng Chế độ Không cần PC.',
    copyPrompt: 'Sao chép câu nhắn gửi AI',
    copiedPrompt: 'Đã sao chép câu nhắn.',
    modeLabel: 'Chế độ tối ưu',
    flagsLabel: 'Cờ CLI mở rộng',
    modes: {
      focused: "focused (Chỉ sửa mục đã chọn)",
      balanced: "balanced (M3 + M7)",
      notifications: 'notifications (Chỉ M3 thông báo)',
      battery: "battery (Chỉ tư vấn)",
      voice: 'voice (Chỉ M6 Gemini / Maps)',
      all: 'all (Đầy đủ M1 + M2 + M3 + M6 + M7)',
    },
    flagLabels: {
      fixVoice: '--fix-voice (Giọng nói Gemini / Maps)',
      fixPlayLinks: '--fix-play-links (Mở link bằng CH Play)',
      fixGps: '--fix-gps (Sửa lệch GPS Maps)',
      grantMoreLocale2: '--grant-morelocale2 (Ngôn ngữ app)',
      debloatSafe: "--debloat-safe + --recovery-record",
      oemTweaks: '--oem-tweaks (Tùy chỉnh OEM đã kiểm chứng)',
    },
    adbPrereqHeading: 'Lưu ý USB / Gỡ lỗi không dây ADB cho hãng này',
    clonedAppHeading: 'Mục Nhân bản ứng dụng',
    androidAutoHeading: 'Thực tế về Android Auto',
    hardLimitsHeading: 'Giới hạn cứng trung thực (Không hứa hẹn sai)',
    redZoneHeading: 'Gói hệ thống lõi được khóa bảo vệ (Không bao giờ chạm)',
    commandsHeading: 'Chuỗi lệnh dành cho lập trình viên (Quét -> Kế hoạch -> Áp dụng -> Hoàn tác)',
    noPcHeading: 'Danh sách bấm trực tiếp trên điện thoại (Không cần máy tính)',
    unsupportedHeading: 'Dừng cứng: Hệ điều hành không chạy AOSP',
    copyCommand: 'Sao chép lệnh',
    copiedCommand: 'Đã sao chép lệnh.',
    openFullGuide: 'Xem hướng dẫn đầy đủ hãng này',
  },
  oemTable: {
    heading: 'Bảng các hãng nội địa Trung được hỗ trợ',
    colOem: 'Thương hiệu',
    colOs: 'Dòng ROM nội địa',
    colStatus: 'Trạng thái',
    colClone: 'Nhân bản app',
    colAa: 'Hạ tầng Android Auto',
    colGuide: 'Hướng dẫn chi tiết',
    aaValues: {
      present: 'Có gói SYSTEM (OriginOS 5/6)',
      varies: 'Tùy bản dựng (AI quét trực tiếp)',
      missing: 'Thiếu gói SYSTEM trên ROM CN',
      unsupported: 'Không dùng AOSP (Dừng cứng)',
    },
    readGuide: 'Xem hướng dẫn',
    unsupportedLabel: 'Không hỗ trợ',
  },
  modulesSection: {
    heading: 'Bảy năng lực mà AI tự phối hợp xử lý bên dưới.',
    subhead:
      'Bạn không cần nhớ tên cờ hay dòng lệnh. Trợ lý AI chỉ kích hoạt đúng phần mà điện thoại bạn thực sự cần.',
    featuredTag: 'Nhu cầu phổ biến nhất',
    items: [
      {
        code: 'M3',
        title: 'Thông báo tức thì, Đồng hồ & Ứng dụng nhân bản',
        summary:
          "Thử riêng tin nhắn và cuộc gọi khi khóa máy. Thử lại sau khởi động.",
        flags: '--mode balanced | --keep-apps | *#*#426#*#*',
      },
      {
        code: 'M6',
        title: 'Giọng nói Gemini, Google Maps & Android Auto (Khi cần)',
        summary:
          "Kiểm tra bản ROM, xe và kiểu kết nối. ADB không bổ sung được thành phần hệ thống còn thiếu.",
        flags: '--fix-voice | --mode voice | --grant-assistant-personal-perms',
      },
      {
        code: 'M1',
        title: 'Google Play Store & Chặn cướp link tải',
        summary:
          "Thử cả liên kết web và liên kết chợ. Giữ cập nhật chợ hãng.",
        flags: '--fix-play-links',
      },
      {
        code: 'M2',
        title: 'Ngôn ngữ ứng dụng, Font chữ đậm & Bàn phím',
        summary:
          "Giữ bàn phím bảo mật khi nhập mật khẩu. Kiểm tra ngôn ngữ và phông chữ riêng.",
        flags: '--grant-morelocale2',
      },
      {
        code: 'M4',
        title: 'Dọn dẹp app rác Trung Quốc & Quảng cáo an toàn',
        summary:
          "Chỉ gỡ khi được đồng ý. Luôn giữ chợ hãng. Gỡ tự động cần lịch sử khôi phục trên cùng bản dựng.",
        flags: '--debloat-safe | --debloat-pkgs',
      },
      {
        code: 'M5',
        title: 'Độ chính xác GPS, VoLTE/5G & Kiểm tra khóa vùng',
        summary:
          'Cải thiện bắt GPS trong phố cho Google Maps, hướng dẫn bật VoLTE nhà mạng và nói rõ giới hạn băng tần 5G/4G phần cứng.',
        flags: '--fix-gps',
      },
      {
        code: 'M7',
        title: 'Chẩn đoán pin theo dữ liệu & Nghiên cứu ROM mới an toàn',
        summary:
          'Đọc thống kê pin thực tế để chỉ ra đúng app gây hao pin trên máy bạn và kiểm duyệt mọi giải pháp ROM mới theo chuẩn OWASP LLM01.',
        flags: '--mode battery | check_freshness.py | validate_actions.py',
      },
    ],
  },
  safetySection: {
    eyebrow: 'An Toàn Từ Thiết Kế',
    heading: "Duyệt trước khi áp dụng",
    subhead:
      "Hãy sao lưu trước. Không thể bảo đảm khôi phục dữ liệu hoặc khả năng dùng ngân hàng và NFC.",
    steps: [
      {
        number: '01',
        title: 'Kiểm tra thực tế trước, không đoán mò',
        detail:
          'Đọc đúng danh sách ứng dụng, quyền và cài đặt đang có trên máy trước khi đề xuất bất kỳ thay đổi nào.',
      },
      {
        number: '02',
        title: 'Khóa cứng danh sách lõi Red-Zone',
        detail:
          'Tự động chặn chạm vào trình quản lý nguồn (com.vivo.pem, com.miui.securitycenter, com.oplus.battery, com.hihonor.iaware), màn hình chính, CH Play, WebView và ví NFC.',
      },
      {
        number: '03',
        title: "User 0 · Doze",
        detail:
          "Cài đặt toàn máy và Doze có thể ảnh hưởng hồ sơ khác.",
      },
      {
        number: '04',
        title: 'Đọc ngược kiểm chứng từng dòng',
        detail:
          "Lưu giá trị gốc và đọc lại khi hoàn tác.",
      },
      {
        number: '05',
        title: 'Che thông tin riêng tư & Cổng thoát Ngân hàng / eID',
        detail:
          "Tắt gỡ lỗi và khôi phục tùy chọn bảo mật trước khi thử ứng dụng ngân hàng.",
      },
    ],
    ecosystemHeading: 'Hỗ trợ hệ sinh thái ứng dụng toàn cầu & Việt Nam',
    ecosystemSubhead:
      'Tích hợp sẵn các nhóm ngân hàng, thanh toán, nhắn tin, đồng hồ và chìa khóa xe trên toàn thế giới. Muốn giữ thêm app ngân hàng địa phương chỉ cần nhắc tên trong chat.',
    bankingLabel: 'Ngân hàng & Ví điện tử toàn cầu',
    globalMessagingLabel: 'Nhắn tin & Công việc',
    wearablesLabel: 'Đồng hồ thông minh & Chìa khóa xe',
  },
  faqSection: {
    heading: 'Câu hỏi thường gặp, giải đáp dễ hiểu',
    subhead: 'Câu trả lời rõ ràng cho người dùng không rành kỹ thuật và các công cụ tìm kiếm AI.',
    items: [
      {
        question: 'Không rành công nghệ hay dòng lệnh có tự dùng CN Android Optimizer được không?',
        answer:
          'Hoàn toàn được. Bạn chỉ cần dán đúng 1 câu vào Antigravity, Claude Code, Cursor, Codex CLI, OpenCode hoặc Gemini CLI để cài skill, sau đó nhắn bằng tiếng Việt bình thường về lỗi bạn đang gặp. AI sẽ tự hỏi để hỗ trợ cài ADB qua cáp USB hoặc Gỡ lỗi không dây Android 11+ trên Wi-Fi nhà riêng, hay chuyển sang chế độ bấm tay không cần máy tính.',
      },
      {
        question: 'Tối ưu xong có làm mất dữ liệu, lỗi ngân hàng, VNeID hay mất cập nhật OTA không?',
        answer:
          "Hãy sao lưu trước. Không thể bảo đảm khôi phục dữ liệu hoặc khả năng dùng ngân hàng và NFC. Tắt gỡ lỗi và khôi phục tùy chọn bảo mật trước khi thử ứng dụng ngân hàng.",
      },
      {
        question: 'Có bật được Android Auto trên Xiaomi HyperOS nội địa Trung bằng ADB không?',
        answer:
          "Kiểm tra bản ROM, xe và kiểu kết nối. ADB không bổ sung được thành phần hệ thống còn thiếu.",
      },
      {
        question: 'Nếu không có cáp USB hoặc không muốn cắm điện thoại vào máy tính thì sao?',
        answer:
          'Với máy Android 11+ trên mạng Wi-Fi nhà riêng tin cậy, bạn có thể kết nối không cần cáp qua Gỡ lỗi không dây (adb pair và adb connect; khóa theo serial phần cứng giúp verify và rollback vẫn hoạt động ngay cả khi đổi cổng sau khởi động lại, tuyệt đối không dùng adb tcpip 5555 cũ). Nếu không dùng máy tính, hãy dùng chế độ bấm tay trên điện thoại. Đo lại sau khi cập nhật OTA.',
      },
      {
        question: 'Vì sao Huawei HarmonyOS NEXT không được hỗ trợ?',
        answer:
          'Huawei HarmonyOS NEXT đã loại bỏ hoàn toàn nhân Android/AOSP và công cụ ADB chuẩn. Khi phát hiện HarmonyOS NEXT không có AOSP, AI sẽ dừng ngay lập tức và giải thích rõ phạm vi chỉ hỗ trợ điện thoại Android nội địa Trung.',
      },
      {
        question: 'Nếu sau này muốn quay về như ban đầu thì làm thế nào?',
        answer:
          "Giữ thư mục phiên để khôi phục mục đã ghi trên đúng máy và bản dựng. Cần xử lý riêng dữ liệu ứng dụng và thay đổi thủ công. Lưu giá trị gốc và đọc lại khi hoàn tác.",
      },
    ],
  },
  oemPage: {
    breadcrumbHome: 'Trang chủ',
    breadcrumbOems: 'Các hãng hỗ trợ',
    titleTemplate: 'Hướng dẫn tối ưu {brand} ({os}) không root',
    descriptionTemplate:
      'Cách nhắn AI tự tối ưu, lưu ý USB/ADB, danh sách Red-Zone bảo vệ, giới hạn trung thực và checklist bấm tay cho máy {brand} ({os}) nội địa Trung.',
    verifiedSdkLabel: 'Đã kiểm chứng đến Android SDK',
    clonedFeatureLabel: 'Mục Nhân bản ứng dụng',
    adbPrereqTitle: 'Lưu ý USB / Gỡ lỗi không dây ADB & Đặc thù hãng',
    hardLimitsTitle: 'Giới hạn cứng trung thực (Đọc trước)',
    redZoneTitle: 'Danh sách gói hệ thống Red-Zone được bảo vệ',
    redZoneSubtitle:
      "Hãy sao lưu trước. Không thể bảo đảm khôi phục dữ liệu hoặc khả năng dùng ngân hàng và NFC.",
    safeTweaksTitle: 'Khóa cài đặt OEM an toàn đã kiểm chứng (--oem-tweaks)',
    safeTweaksColKey: 'Khóa cài đặt',
    safeTweaksColSafe: 'Giá trị tối ưu',
    safeTweaksColRollback: "Nhật ký thay đổi",
    safeTweaksColEffect: 'Tác dụng',
    debloatTitle: "--debloat-safe + --recovery-record",
    debloatNote:
      "Chỉ gỡ khi được đồng ý. Luôn giữ chợ hãng. Gỡ tự động cần lịch sử khôi phục trên cùng bản dựng.",
    cliTitle: 'Lệnh chạy nhanh cho lập trình viên (Tùy chọn)',
    uiChecklistTitle: 'Checklist bấm trực tiếp trên điện thoại',
    exitGateTitle: 'Nhắc nhở thoát an toàn cho Ngân hàng & Định danh số',
    exitGateBody:
      "Tắt gỡ lỗi và khôi phục tùy chọn bảo mật trước khi thử ứng dụng ngân hàng.",
    otherOemsTitle: 'Các hãng điện thoại nội địa khác',
    backHome: 'Quay về trang chủ',
  },
  oems: {
    'vivo-originos': {
      summary:
        "OriginOS 4 / 5 / 6. Duyệt trước khi áp dụng. Cài đặt toàn máy và Doze có thể ảnh hưởng hồ sơ khác.",
      adbPrereq:
        "设置 → 系统管理 → 开发者选项 → USB 调试. Tắt gỡ lỗi và khôi phục tùy chọn bảo mật trước khi thử ứng dụng ngân hàng.",
      androidAutoNote:
        "Kiểm tra bản ROM, xe và kiểu kết nối. ADB không bổ sung được thành phần hệ thống còn thiếu.",
      hardLimits: [
        "Hãy sao lưu trước. Không thể bảo đảm khôi phục dữ liệu hoặc khả năng dùng ngân hàng và NFC.",
        'Jovi/OriginOS CN AI, Circle to Search, Google Timeline, đồng hồ WearOS quốc tế và eSIM vẫn bị giới hạn bởi ROM nội địa.',
        'Các băng tần 5G/4G vật lý bị thiếu trên phần cứng không thể mở bằng phần mềm.',
      ],
      uiChecklist: [
        'Tắt Tối ưu hóa chế độ chờ khi ngủ trong Cài đặt -> Pin -> Quản lý tiết kiệm pin.',
        'Với Play Services, Google, Gemini và các app nhắn tin/ngân hàng chính: chọn Tiêu thụ điện nền cao, bật Tự khởi động và Khởi chạy liên kết, tắt Tạm dừng nếu không sử dụng, và Khóa 3 đến 5 app chat trong Đa nhiệm.',
        "Giữ bàn phím bảo mật khi nhập mật khẩu. Kiểm tra ngôn ngữ và phông chữ riêng.",
        'Nếu chữ dấu bôi đậm bị lỗi hiển thị, đổi phông chữ hệ thống trong Chủ đề / Hiển thị sang Roboto hoặc Noto Sans.',
        "Thử cả liên kết web và liên kết chợ. Giữ cập nhật chợ hãng.",
      ],
      redZoneNote:
        'Tắt com.vivo.pem làm hỏng kết nối CH Play và kiểm soát nhiệt; com.vivo.wallet và com.vivo.nfc quản lý chìa khóa xe NFC (Tesla, BYD, VinFast, BMW).',
    },
    'oppo-coloros': {
      summary:
        'Hồ sơ Beta cho OPPO, OnePlus và realme chạy ColorOS 14 đến 17 nội địa. Cần bật thêm mục Tắt giám sát quyền khi dùng cáp USB.',
      adbPrereq:
        'Trong Cài đặt -> Cài đặt bổ sung -> Tùy chọn nhà phát triển, bật cả Gỡ lỗi USB và Tắt giám sát quyền để AI cấp quyền chạy nền mượt mà.',
      androidAutoNote:
        "Kiểm tra bản ROM, xe và kiểu kết nối. ADB không bổ sung được thành phần hệ thống còn thiếu.",
      hardLimits: [
        'Một số bản ColorOS CN giới hạn Tự khởi chạy trong Cài đặt ở mức 5 app. Hãy chọn 5 app quan trọng nhất trong UI, phần còn lại để ADB hỗ trợ.',
        'Tránh cập nhật ứng dụng Google/quốc tế qua App Market Trung Quốc vì có thể tự reset quyền chạy nền.',
        'Một số máy OnePlus/realme nội địa có thể bị khóa vùng gọi điện ngoài Trung Quốc; Breeno AI và băng tần 5G/4G phần cứng không đổi được bằng phần mềm.',
      ],
      uiChecklist: [
        'Bật Dịch vụ Google cơ bản trong Cài đặt -> Người dùng & tài khoản -> Dịch vụ Google.',
        'Tắt Tối ưu hóa chế độ chờ khi ngủ trong Cài đặt -> Pin -> Cài đặt nâng cao.',
        'Với Play Services và top 5 app chat/ngân hàng: bật Cho phép hoạt động nền & Tự khởi chạy, tắt Tạm dừng nếu không sử dụng, và Khóa 3 đến 5 app trong Đa nhiệm.',
        "Giữ bàn phím bảo mật khi nhập mật khẩu. Kiểm tra ngôn ngữ và phông chữ riêng.",
        "Thử cả liên kết web và liên kết chợ. Giữ cập nhật chợ hãng.",
      ],
      redZoneNote:
        'Không xóa com.oplus.athena, com.oplus.battery hay com.finshell.wallet vì ảnh hưởng độ ổn định bộ nhớ, nhiệt độ và ví NFC.',
    },
    'xiaomi-hyperos': {
      summary:
        "HyperOS 1 / 2 / 3. Kiểm tra bản ROM, xe và kiểu kết nối. ADB không bổ sung được thành phần hệ thống còn thiếu.",
      adbPrereq:
        'Bật cả Gỡ lỗi USB và Gỡ lỗi USB (Cài đặt bảo mật) trong Tùy chọn nhà phát triển (Xiaomi yêu cầu tài khoản Mi và SIM đang hoạt động).',
      androidAutoNote:
        "Kiểm tra bản ROM, xe và kiểu kết nối. ADB không bổ sung được thành phần hệ thống còn thiếu.",
      hardLimits: [
        "Kiểm tra bản ROM, xe và kiểu kết nối. ADB không bổ sung được thành phần hệ thống còn thiếu.",
        'Menu hệ thống chỉ có tiếng Trung và tiếng Anh. MoreLocale 2 giúp chuyển ngôn ngữ ứng dụng bên thứ ba và Google sang tiếng Việt trong khi Cài đặt giữ tiếng Anh.',
        'Mở khóa bootloader bị siết chặt và ảnh hưởng tới ngân hàng/định danh số.',
        'HyperAI/XiaoAI nội địa và các băng tần 5G/4G phần cứng thiếu không thể mở qua phần mềm.',
      ],
      uiChecklist: [
        'Bật Dịch vụ Google cơ bản (Settings -> Additional settings -> Accounts & sync) và cài CH Play từ GetApps.',
        'Với Play Services và app chat/ngân hàng: bật Autostart, đặt Battery saver thành No restrictions, Khóa 3 đến 5 app trong Đa nhiệm, và trong Security -> Boost speed đặt xóa cache & ngắt mạng khi khóa thành Never.',
        'Thu hồi quyền msa và System Daemon trong Authorization & revocation; tắt đề xuất quảng cáo trong Security, Themes, File Manager và Downloads.',
        "Giữ bàn phím bảo mật khi nhập mật khẩu. Kiểm tra ngôn ngữ và phông chữ riêng.",
      ],
      redZoneNote:
        'Xóa com.miui.securitycenter, com.xiaomi.finddevice hoặc com.miui.powerkeeper dễ gây treo logo hoặc lỗi pin/tần số quét.',
    },
    'honor-magicos': {
      summary:
        'Hồ sơ Beta cho HONOR MagicOS 8 đến 10 nội địa với công tắc Dịch vụ Google tích hợp sẵn và quy tắc 3 công tắc Khởi chạy ứng dụng.',
      adbPrereq:
        'Bật Gỡ lỗi USB và Cho phép gỡ lỗi ADB ở chế độ chỉ sạc trong Cài đặt -> Hệ thống & cập nhật -> Tùy chọn nhà phát triển.',
      androidAutoNote:
        "Kiểm tra bản ROM, xe và kiểu kết nối. ADB không bổ sung được thành phần hệ thống còn thiếu.",
      hardLimits: [
        'MagicOS CN ưu tiên trợ lý YOYO mặc định; AI sẽ kiểm chứng đọc ngược sau khi chuyển sang Google/Gemini.',
        'YOYO AI, Circle to Search, Google Timeline, WearOS quốc tế, eSIM và băng tần phần cứng vẫn bị giới hạn trên ROM CN.',
      ],
      uiChecklist: [
        'Bật Dịch vụ Google Play trong Cài đặt -> Tài khoản/Ứng dụng rồi cài CH Play từ HONOR App Market.',
        'Trong Cài đặt -> Ứng dụng -> Khởi chạy ứng dụng: tắt Quản lý tự động và bật cả 3 mục Tự khởi chạy, Khởi chạy phụ và Chạy nền cho Play Services và app chat/ngân hàng.',
        'Bật Duy trì kết nối khi ngủ trong Pin -> Cài đặt pin khác và Khóa 3 đến 5 app chat trong Đa nhiệm.',
        "Giữ bàn phím bảo mật khi nhập mật khẩu. Kiểm tra ngôn ngữ và phông chữ riêng.",
        'Tắt Chương trình cải thiện trải nghiệm, Quảng cáo cá nhân hóa và HONOR RAM Turbo nếu có.',
      ],
      redZoneNote:
        'Giữ nguyên com.hihonor.iaware, com.huawei.powergenie, com.hihonor.systemmanager và com.hihonor.wallet.',
    },
    'generic-aosp': {
      summary:
        'Hồ sơ chuẩn Android an toàn cho Nubia, RedMagic MyOS, ZTE, Lenovo ZUI, Meizu Flyme AIOS và các máy Android nội địa mới.',
      adbPrereq:
        'Bật Gỡ lỗi USB trong Tùy chọn nhà phát triển. Chế độ dự phòng không bao giờ ghi khóa OEM đoán mò hay gỡ ứng dụng.',
      androidAutoNote:
        "Kiểm tra bản ROM, xe và kiểu kết nối. ADB không bổ sung được thành phần hệ thống còn thiếu.",
      hardLimits: [
        'Chỉ áp dụng các thiết lập chuẩn Android Tầng 1 (Doze, AppOps, standby buckets, giọng nói động và tối ưu quét Wi-Fi/BLE).',
        'Máy chỉ có tiếng Anh/Trung (như Nubia MyOS, Lenovo ZUI) dùng MoreLocale 2 để đổi ngôn ngữ ứng dụng.',
        'Không thể bổ sung băng tần 5G/4G phần cứng bằng phần mềm.',
      ],
      uiChecklist: [
        'Bật Dịch vụ Google cơ bản trong Cài đặt -> Google / Tài khoản.',
        'Cho phép Tự khởi động và chạy nền không giới hạn cho Google Play Services, app nhắn tin và ngân hàng; tắt Tạm dừng nếu không sử dụng.',
        'Tắt ngắt mạng khi ngủ ban đêm trong Pin và Khóa 3 đến 5 app chat trong Đa nhiệm.',
        "Giữ bàn phím bảo mật khi nhập mật khẩu. Kiểm tra ngôn ngữ và phông chữ riêng.",
      ],
      redZoneNote:
        'Chế độ dự phòng không gỡ bất kỳ gói nào và bảo vệ trọn vẹn khung Android lõi, CH Play, WebView và NFC.',
    },
    'huawei-harmonyos-next': {
      summary:
        'Dừng cứng an toàn: HarmonyOS NEXT đã bỏ hoàn toàn Android/AOSP nên không thể áp dụng quy trình tối ưu Android.',
      adbPrereq: 'Hệ điều hành không hỗ trợ: kiến trúc phi AOSP. Không chạy kịch bản Android ADB.',
      androidAutoNote: 'Không hỗ trợ: không có khung Android hay Dịch vụ Google.',
      hardLimits: [
        'HarmonyOS NEXT không hỗ trợ ứng dụng Android hay các lệnh ADB pm, appops, deviceidle.',
        'AI tự động nhận diện HarmonyOS NEXT và dừng ngay kèm giải thích dễ hiểu.',
        'HarmonyOS 4.x cũ hơn vẫn có nền AOSP nhưng thiếu GMS gốc nên lệnh ADB đơn thuần không khôi phục được GMS hay Android Auto.',
      ],
      uiChecklist: [
        'Quy trình Android ADB không áp dụng cho HarmonyOS NEXT.',
        'Hãy dùng cài đặt quản lý ứng dụng gốc của HarmonyOS và AppGallery.',
      ],
      redZoneNote: 'Hệ thống dừng ngay trước khi tạo bất kỳ lệnh thay đổi nào.',
    },
  },
  starSection: {
    heading: 'Hướng dẫn này có giúp ích cho máy của bạn?',
    body: 'CN Android Optimizer hoàn toàn miễn phí và mã nguồn mở (MIT). Nếu dự án giúp bạn sửa lỗi thông báo hoặc tiết kiệm thời gian, hãy ủng hộ 1 sao trên GitHub để nhiều người dùng điện thoại nội địa khác dễ tìm thấy hơn.',
    oemCompactBody: 'Miễn phí và mã nguồn mở (MIT). 1 sao của bạn trên GitHub giúp người dùng cùng dòng máy dễ tìm thấy hướng dẫn an toàn này hơn.',
    primaryCta: 'Tặng 1 sao trên GitHub',
    secondaryCta: 'Báo lỗi / Đóng góp thêm',
  },
  quickInstall: {
    dialogTitle: 'Cài đặt nhanh trong 10 giây',
    copiedBadge: 'Đã tự sao chép câu lệnh',
    readyBadge: 'Sẵn sàng cài đặt',
    subtitle: 'Dán vào ứng dụng AI desktop của bạn (Antigravity, Claude Code, Cursor, Codex, OpenCode, Gemini CLI).',
    tabAi: 'Dán vào AI',
    tabNpx: 'Lệnh npx',
    copyAgain: 'Sao chép lại',
    copiedConfirm: 'Đã sao chép',
    copyFailed: 'Trình duyệt chặn clipboard. Hãy bôi đen và sao chép thủ công bên trên.',
    githubNote: 'Mã nguồn mở MIT, kiểm tra chỉ đọc và không cần root. Mở repo GitHub để xem mã nguồn và tặng 1 sao nếu dự án hữu ích.',
    openGithubCta: 'Mở GitHub & tặng 1 sao',
    viewFullGuide: 'Xem hướng dẫn chi tiết',
    closeLabel: 'Đóng hộp thoại cài đặt',
    postCopyNudge: 'Thấy hữu ích?',
    postCopyStarLink: 'Tặng 1 sao trên GitHub',
  },
  footer: {
    tagline: 'Skill AI mã nguồn mở, dễ dùng cho người không chuyên trên điện thoại Android nội địa Trung toàn cầu.',
    metaLine: "MIT · 3.1.0 · Python 3.9+",
    oemGuidesHeading: 'Hướng dẫn theo hãng',
    surfacesHeading: 'Bề mặt AI & Lập chỉ mục',
    languagesHeading: 'Ngôn ngữ hỗ trợ',
    mdTwinLabel: 'Bản Markdown (.md)',
  },
};
