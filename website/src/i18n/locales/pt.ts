import type { LocaleDictionary } from '../types';

export const pt: LocaleDictionary = {
  meta: {
    title: 'CN Android Optimizer: Otimize seu Android Chinês Só Conversando',
    description: "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. Diagnóstico somente leitura. Revisar antes de aplicar.",
    ogSubtitle: 'Skill IA global sem root para celulares Android chineses importados, em 10 segundos',
  },
  nav: {
    prompts: 'O que Pedir',
    install: 'Instalar',
    oems: 'Aparelhos',
    safety: 'Segurança',
    faq: 'FAQ',
    github: 'GitHub',
    starShort: 'Estrela',
    starAria: 'Dê uma estrela ao cn-android-optimizer no GitHub',
    languageLabel: 'Idioma',
    menuLabel: 'Alternar menu de navegação',
  },
  statusLabels: {
    verified: 'Verificado',
    beta: 'Beta',
    fallback: 'Fallback AOSP',
    unsupported: 'Não suportado',
  },
  hero: {
    eyebrow: 'Skill Open-Source para Agentes IA',
    headline: 'Otimize seu Android chinês importado apenas conversando com sua IA.',
    subhead:
      "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. Diagnóstico somente leitura. Revisar antes de aplicar.",
    primaryCta: 'Instalar em 10 Segundos',
    secondaryCta: 'Ver Exemplos de Mensagens',
    chatCardHeader: 'De conversa simples para ação verificada',
    chatCardBadge: "ADB · Diagnóstico somente leitura",
    userSaysLabel: 'Você apenas diz para sua IA',
    userSaysQuote:
      '"Meu vivo chinês atrasa notificações do WhatsApp e do banco e perde bateria à noite. Me ajude a arrumar com segurança."',
    specRows: [
      {
        step: '01',
        label: 'Diagnóstico somente leitura',
        value: 'Verifica seu aparelho primeiro sem alterar nenhuma configuração',
        status: 'ZERO ALTERAÇÕES',
      },
      {
        step: '02',
        label: 'Aprovação em linguagem clara',
        value: 'Mostra exatamente o que ajustar e espera sua confirmação',
        status: 'VOCÊ DECIDE',
      },
      {
        step: '03',
        label: "Mudanças registradas",
        value: "Salva os valores iniciais e confere a restauração.",
        status: "LOG",
      },
      {
        step: '04',
        label: 'Saída segura para Bancos e ID digital',
        value: "Desative a depuração e restaure a segurança antes de testar o banco.",
        status: 'VERIFICADO',
      },
    ],
    specFooter: 'Funciona com cabo USB, Depuração sem fio Android 11+ em Wi-Fi confiável (sua IA oferece instalar o ADB) ou totalmente sem PC.',
  },
  pageActions: {
    groupLabel: 'Ações da página e IA desktop',
    copyMarkdown: 'Copiar Markdown',
    viewMarkdown: 'Ver .md',
    copyUrl: 'Copiar URL',
    openInAi: 'Abrir na IA desktop',
    desktopOnlyNote:
      'Apenas apps desktop. O chat web (chatgpt.com, claude.ai, gemini.google.com) não instala skills nem executa USB/ADB.',
    openAntigravity: 'Antigravity Desktop',
    openClaudeDesktop: 'Claude Desktop (Code)',
    openCursorDesktop: 'Cursor Desktop',
    openCodexDesktop: 'Codex / ChatGPT Desktop',
    copyAgentPrompt: 'Copiar mensagem para outros agentes desktop',
    share: 'Compartilhar',
    copiedMarkdown: 'Markdown copiado para a área de transferência.',
    copiedUrl: 'URL canônica copiada.',
    copiedAgentPrompt: 'Mensagem copiada. Cole no seu agente de IA desktop.',
    openingDesktopHint:
      'Abrindo o app desktop e copiando a mensagem de backup. Se não abrir, instale o app ou cole no seu agente local.',
    copyFailed: 'Acesso à área de transferência bloqueado. Copie o texto manualmente abaixo.',
    manualCopyLabel: 'Texto para cópia manual',
  },
  promptsSection: {
    heading: 'Apenas diga à sua IA o que está incomodando.',
    subhead:
      'Converse em qualquer idioma. Sua IA responde de forma simples, usa os nomes exatos dos menus do seu aparelho e cuida da parte técnica. Clique para copiar.',
    copyPrompt: 'Copiar Mensagem',
    copiedPrompt: 'Mensagem copiada.',
    items: [
      {
        id: 'notifications',
        category: 'Notificações atrasadas',
        prompt:
          'Meu vivo chinês não mostra notificações do WhatsApp, Telegram nem do meu banco até eu abrir os apps.',
      },
      {
        id: 'voice',
        category: 'Voz, Gemini e Android Auto',
        prompt:
          'A busca por voz do Google Maps e o Gemini não escutam meu microfone no celular nem no Android Auto.',
      },
      {
        id: 'battery',
        category: 'Dreno noturno e anúncios chineses',
        prompt:
          'Meu Redmi perde 15% de bateria durante a noite e mostra anúncios em chinês. Me ajude a limpar com segurança.',
      },
      {
        id: 'play',
        category: 'Play Store, idioma e fontes',
        prompt:
          'Configure a Google Play Store direito, impeça a loja chinesa de roubar links e corrija o idioma e as fontes em negrito.',
      },
      {
        id: 'nopc',
        category: 'Sem cabo USB / Sem PC',
        prompt:
          'Tenho um OPPO ColorOS chinês e estou sem cabo de computador. Me dê o passo a passo direto nas configurações do celular.',
      },
      {
        id: 'undo',
        category: "Mudanças registradas",
        prompt:
          "Rollback. Guarde a pasta para restaurar ajustes no mesmo aparelho e versão. Dados e alterações manuais exigem recuperação separada.",
      },
    ],
  },
  installSection: {
    eyebrow: 'Instalação em 10 Segundos',
    heading: 'Instale sem precisar abrir o terminal.',
    subhead: 'Escolha o caminho mais simples. Depois basta descrever o problema no chat.',
    option1Badge: 'Opção 1 · Mais fácil (Sem Terminal)',
    option1Title: 'Cole uma frase no chat do seu agente de IA',
    option1Desc:
      'Funciona no Antigravity, Claude Code, Cursor, OpenAI Codex CLI, OpenCode e Gemini CLI. Sua IA instala o skill na pasta certa e começa a te guiar.',
    option1Button: 'Copiar Frase de Instalação',
    option1Copied: 'Frase copiada.',
    option2Badge: 'Opção 2 · Um único comando',
    option2Title: 'Detecta e instala para todos os seus agentes IA',
    option2Desc: 'Usa skills.sh para vincular o skill globalmente em uma etapa.',
    option2Button: 'Copiar Comando',
    option2Copied: 'Comando copiado.',
    option3Toggle: 'Opção 3: Clone manual do GitHub, download ZIP ou pré-requisitos',
    option3Desc: 'Prefere instalação manual? Escolha seu agente IA abaixo para copiar o script.',
    zipWarningTitle: 'Baixando o ZIP do GitHub?',
    zipWarningBody:
      'O GitHub extrai a pasta como cn-android-optimizer-main. Renomeie para cn-android-optimizer para que SKILL.md fique direto em cn-android-optimizer/SKILL.md.',
    unixTab: 'macOS / Linux',
    windowsTab: 'Windows PowerShell',
    copySnippet: 'Copiar Script Manual',
    copiedSnippet: 'Script copiado.',
    prereqHeading: 'Sobre USB, Depuração sem fio e ADB',
    autoAdbNote:
      'Você não precisa instalar o ADB antes. Ao iniciar o chat, sua IA oferece instalar o Android Platform-Tools automaticamente se faltar, funciona por cabo USB ou Depuração sem fio Android 11+ em Wi-Fi confiável (nunca adb tcpip 5555 legado), ou muda para o Modo Sem PC.',
    onDeviceNote:
      'Sem cabo USB, aparelhos Android 11+ em Wi-Fi confiável podem conectar por Depuração sem fio (adb pair e adb connect, com vínculo de hardware ro.serialno para que verify e rollback sobrevivam a mudanças de porta após reiniciar), ou usar o guia manual sem PC. Verifique de novo após uma atualização OTA.',
  },
  definition: {
    heading: 'Como funciona em 4 passos transparentes.',
    passage:
      "CN Android Optimizer 3.1.0 (MIT, Python 3.9+). Revisar antes de aplicar. Salva os valores iniciais e confere a restauração. Ajustes globais e Doze podem afetar outros perfis. Faça uma cópia. Não há garantia de recuperação dos dados nem de compatibilidade com bancos e NFC.",
    howItWorksHeading: 'O que acontece após você enviar sua mensagem',
    howItWorksSteps: [
      {
        step: '01',
        title: 'Você descreve o problema',
        detail: 'Sua IA pergunta se prefere otimização por cabo USB ou Depuração sem fio Android 11+ em Wi-Fi confiável (oferecendo instalar o adb), ou checklist manual no celular.',
      },
      {
        step: '02',
        title: 'Diagnóstico somente leitura',
        detail: 'Nada é alterado ainda. Sua IA analisa o aparelho e mostra um resumo claro do que realmente precisa de ajuste.',
      },
      {
        step: '03',
        title: "Revisar antes de aplicar",
        detail: "Salva os valores iniciais e confere a restauração.",
      },
      {
        step: '04',
        title: 'Checklist curto e saída segura',
        detail: "Desative a depuração e restaure a segurança antes de testar o banco.",
      },
    ],
    specs: [
      { value: '0 Root', label: "Diagnóstico somente leitura", detail: "Revisar antes de aplicar" },
      { value: '10 Seg', label: 'Sem Terminal', detail: 'Cole 1 frase no seu agente IA' },
      { value: "LOG", label: "Mudanças registradas", detail: "Salva os valores iniciais e confere a restauração." },
      { value: "ADB", label: "Só os itens escolhidos", detail: "Diagnóstico somente leitura" },
    ],
  },
  simulator: {
    eyebrow: 'Verificador de Aparelhos e Gerador de Mensagens',
    heading: 'Verifique sua marca e gere a mensagem pronta para sua IA.',
    subhead:
      'Escolha a marca do celular e marque o que quer resolver. Veja limites reais, apps protegidos e copie a mensagem pronta para sua IA (ou alterne para CLI de desenvolvedor).',
    selectOemLabel: '1. Selecione a marca do seu celular',
    workflowLabel: '2. Escolha como prefere resolver',
    workflowAi: 'Pedir para IA (Mais fácil)',
    workflowNoPc: 'Checklist sem PC',
    workflowCli: 'CLI Desenvolvedor',
    cliPlatformUnix: 'macOS / Linux',
    cliPlatformWindows: 'Windows PowerShell',
    issuesLabel: '3. Marque o que quer corrigir',
    issues: {
      notifications: 'Notificações atrasadas do WhatsApp, Telegram ou bancos',
      voice: 'Microfone do Google Maps / Gemini e Android Auto',
      batteryAds: 'Consumo noturno de bateria e anúncios chineses',
      playLinks: 'Google Play Store e loja chinesa roubando links',
      localeFonts: 'Idioma de apps (MoreLocale 2), fontes em negrito e Teclado seguro',
      gps: 'GPS do Google Maps impreciso na cidade',
      wirelessAdb: 'Usar Depuração sem fio Android 11+ em Wi-Fi confiável (sem cabo USB)',
      noCable: 'Não tenho cabo USB nem PC (quero apenas passos no celular)',
    },
    aiPromptHeading: 'Mensagem pronta para copiar e colar na sua IA',
    aiPromptTemplate:
      'Tenho um celular chinês {brand} ({os}). Use cn-android-optimizer para me ajudar a corrigir com segurança: {issues}. Explique em linguagem simples, peça confirmação antes de alterar algo e mantenha meus bancos e atualizações OTA seguros.',
    aiPromptWirelessNote:
      'Quero conectar via Depuração sem fio Android 11+ na minha rede Wi-Fi doméstica confiável (adb pair e adb connect, sem cabo USB).',
    aiPromptNoCableNote: 'Não tenho computador nem cabo USB, use o Modo Sem PC.',
    copyPrompt: 'Copiar Mensagem para IA',
    copiedPrompt: 'Mensagem copiada.',
    modeLabel: 'Modo de otimização',
    flagsLabel: 'Flags CLI combináveis',
    modes: {
      focused: "focused (Só os itens escolhidos)",
      balanced: "balanced (M3 + M7)",
      notifications: 'notifications (Apenas M3)',
      battery: "battery (Só orientações)",
      voice: 'voice (Apenas M6 voz)',
      all: 'all (M1 + M2 + M3 + M6 + M7)',
    },
    flagLabels: {
      fixVoice: '--fix-voice (Voz Gemini / Maps)',
      fixPlayLinks: '--fix-play-links (Links para Play Store)',
      fixGps: '--fix-gps (Precisão GPS Maps)',
      grantMoreLocale2: '--grant-morelocale2 (Idioma nos apps)',
      debloatSafe: "--debloat-safe + --recovery-record",
      oemTweaks: '--oem-tweaks (Chaves OEM verificadas)',
    },
    adbPrereqHeading: 'Nota USB / ADB sem fio desta marca',
    clonedAppHeading: 'Menu de Apps Clonados',
    androidAutoHeading: 'Realidade do Android Auto',
    hardLimitsHeading: 'Limites reais (Sem promessas falsas)',
    redZoneHeading: 'Pacotes de sistema protegidos (Nunca alterados)',
    commandsHeading: 'Pipeline CLI para desenvolvedores (Sonda -> Plano -> Aplicar -> Reverter)',
    noPcHeading: 'Checklist passo a passo no celular (Sem PC)',
    unsupportedHeading: 'Parada obrigatória: Sistema não AOSP',
    copyCommand: 'Copiar comandos',
    copiedCommand: 'Comandos copiados.',
    openFullGuide: 'Abrir guia completo desta marca',
  },
  oemTable: {
    heading: 'Marcas chinesas compatíveis e status real',
    colOem: 'Marca',
    colOs: 'Família ROM Chinesa',
    colStatus: 'Status',
    colClone: 'Apps Clonados',
    colAa: 'Stub Android Auto',
    colGuide: 'Guia completo',
    aaValues: {
      present: 'Stub SYSTEM presente (OriginOS 5/6)',
      varies: 'Varia por build (verificado ao vivo)',
      missing: 'Sem stub SYSTEM na ROM chinesa',
      unsupported: 'Não AOSP (Não suportado)',
    },
    readGuide: 'Ver guia',
    unsupportedLabel: 'Parada',
  },
  modulesSection: {
    heading: 'Sete capacidades que sua IA coordena automaticamente.',
    subhead: 'Você não precisa decorar comandos. A IA ativa apenas o que o diagnóstico do seu aparelho realmente pede.',
    featuredTag: 'Mais pedido',
    items: [
      {
        code: 'M3',
        title: 'Notificações Instantâneas, Relógios e Apps Clonados',
        summary:
          "Teste mensagens e chamadas separadamente e repita após reiniciar.",
        flags: '--mode balanced | --keep-apps | *#*#426#*#*',
      },
      {
        code: 'M6',
        title: 'Voz, Gemini e Android Auto (Quando solicitado)',
        summary:
          "Confira a versão, o carro e a conexão. O ADB não fornece componentes ausentes do sistema.",
        flags: '--fix-voice | --mode voice | --grant-assistant-personal-perms',
      },
      {
        code: 'M1',
        title: 'Google Play Store e Links',
        summary: "Teste links da web e da loja. Mantenha as atualizações.",
        flags: '--fix-play-links',
      },
      {
        code: 'M2',
        title: 'Idioma de Apps, Fontes em Negrito e Teclado',
        summary:
          "Mantenha o teclado seguro para senhas. Confira o idioma e as fontes.",
        flags: '--grant-morelocale2',
      },
      {
        code: 'M4',
        title: 'Limpeza Segura de Bloatware e Anúncios Chineses',
        summary: "A remoção exige aprovação. A loja original fica. A remoção automática exige um registro de recuperação desta versão.",
        flags: '--debloat-safe | --debloat-pkgs',
      },
      {
        code: 'M5',
        title: 'Precisão GPS, VoLTE/5G e Checagem Regional',
        summary: 'Melhora o GPS urbano do Google Maps e diferencia ajustes de VoLTE por software de bandas 5G/4G ausentes no hardware.',
        flags: '--fix-gps',
      },
      {
        code: 'M7',
        title: 'Diagnóstico Real de Bateria e Pesquisa OWASP LLM01',
        summary: 'Lê estatísticas reais de bateria do seu aparelho e valida soluções de ROMs novas sob listas JSON rigorosas.',
        flags: '--mode battery | check_freshness.py | validate_actions.py',
      },
    ],
  },
  safetySection: {
    eyebrow: 'Seguro por Padrão',
    heading: "Revisar antes de aplicar",
    subhead: "Faça uma cópia. Não há garantia de recuperação dos dados nem de compatibilidade com bancos e NFC.",
    steps: [
      {
        number: '01',
        title: 'Analisa primeiro, nunca chuta',
        detail: 'Lê seus apps, permissões e ajustes reais antes de propor qualquer mudança.',
      },
      {
        number: '02',
        title: 'Trava Red-Zone do sistema',
        detail:
          'Bloqueia tocar em gestores de energia centrais (com.vivo.pem, com.miui.securitycenter, com.oplus.battery, com.hihonor.iaware), launchers, Play Store, WebView e carteiras NFC.',
      },
      {
        number: '03',
        title: "User 0 · Doze",
        detail: "Ajustes globais e Doze podem afetar outros perfis.",
      },
      {
        number: '04',
        title: 'Conferência Read-Back ao vivo',
        detail: "Salva os valores iniciais e confere a restauração.",
      },
      {
        number: '05',
        title: 'Privacidade global e saída segura bancária',
        detail: "Desative a depuração e restaure a segurança antes de testar o banco.",
      },
    ],
    ecosystemHeading: 'Ecossistema global de apps integrado',
    ecosystemSubhead: 'Pronto para bancos, carteiras, mensageiros, relógios e chaves de carros no mundo todo. Basta citar seu banco local no chat para protegê-lo.',
    bankingLabel: 'Bancos e Carteiras Globais',
    globalMessagingLabel: 'Mensageiros Globais',
    wearablesLabel: 'Smartwatches e Chaves EV',
  },
  faqSection: {
    heading: 'Perguntas frequentes, respostas diretas',
    subhead: 'Tudo o que usuários iniciantes e motores de resposta IA precisam saber.',
    items: [
      {
        question: 'Preciso saber usar terminal ou programar para usar o CN Android Optimizer?',
        answer:
          'Não. Cole uma frase no Antigravity, Claude Code, Cursor, Codex CLI, OpenCode ou Gemini CLI para instalar e depois converse no seu idioma sobre o que quer ajustar. Sua IA oferece instalar o adb automaticamente para cabo USB ou Depuração sem fio Android 11+ em Wi-Fi confiável, ou entrega o checklist sem PC.',
      },
      {
        question: 'Isso afeta meus dados, bancos, ID digital ou atualizações OTA?',
        answer:
          "Faça uma cópia. Não há garantia de recuperação dos dados nem de compatibilidade com bancos e NFC. Desative a depuração e restaure a segurança antes de testar o banco.",
      },
      {
        question: 'O ADB consegue ativar o Android Auto no Xiaomi HyperOS China ROM?',
        answer:
          "Confira a versão, o carro e a conexão. O ADB não fornece componentes ausentes do sistema.",
      },
      {
        question: 'E se eu não tiver cabo USB ou não quiser ligar o celular no PC?',
        answer:
          'No Android 11+ em Wi-Fi doméstico confiável você pode conectar sem cabo via Depuração sem fio (adb pair e adb connect; o vínculo por serial de hardware mantém verify e rollback funcionando mesmo se a porta mudar após reiniciar, e o adb tcpip 5555 antigo nunca é usado). Caso contrário, use o guia manual no celular e verifique de novo após uma atualização OTA.',
      },
      {
        question: 'Por que o Huawei HarmonyOS NEXT não é suportado?',
        answer:
          'O HarmonyOS NEXT removeu o Android/AOSP e as ferramentas ADB padrão. Sua IA identifica isso automaticamente e interrompe com explicação clara.',
      },
      {
        question: 'Como desfazer tudo depois?',
        answer:
          "Guarde a pasta para restaurar ajustes no mesmo aparelho e versão. Dados e alterações manuais exigem recuperação separada. Salva os valores iniciais e confere a restauração.",
      },
    ],
  },
  oemPage: {
    breadcrumbHome: 'Início',
    breadcrumbOems: 'Aparelhos',
    titleTemplate: 'Guia sem root para {brand} ({os})',
    descriptionTemplate:
      'Configuração com IA em linguagem simples, requisitos USB, lista Red-Zone protegida, limites reais e checklist manual para {brand} ({os}).',
    verifiedSdkLabel: 'Verificado até Android SDK',
    clonedFeatureLabel: 'Menu de apps clonados',
    adbPrereqTitle: 'Notas USB / ADB sem fio da marca',
    hardLimitsTitle: 'Limites reais (Leia primeiro)',
    redZoneTitle: 'Lista Red-Zone protegida',
    redZoneSubtitle: "Faça uma cópia. Não há garantia de recuperação dos dados nem de compatibilidade com bancos e NFC.",
    safeTweaksTitle: 'Chaves OEM seguras verificadas (--oem-tweaks)',
    safeTweaksColKey: 'Chave',
    safeTweaksColSafe: 'Valor seguro',
    safeTweaksColRollback: "Mudanças registradas",
    safeTweaksColEffect: 'Efeito',
    debloatTitle: "--debloat-safe + --recovery-record",
    debloatNote: "A remoção exige aprovação. A loja original fica. A remoção automática exige um registro de recuperação desta versão.",
    cliTitle: 'Referência CLI para desenvolvedores (Opcional)',
    uiChecklistTitle: 'Checklist passo a passo no celular',
    exitGateTitle: 'Lembrete de saída segura para Bancos e ID digital',
    exitGateBody: "Desative a depuração e restaure a segurança antes de testar o banco.",
    otherOemsTitle: 'Outras marcas compatíveis',
    backHome: 'Voltar para o resumo',
  },
  oems: {
    'vivo-originos': {
      summary: "OriginOS 4 / 5 / 6. Revisar antes de aplicar. Ajustes globais e Doze podem afetar outros perfis.",
      adbPrereq: "设置 → 系统管理 → 开发者选项 → USB 调试. Desative a depuração e restaure a segurança antes de testar o banco.",
      androidAutoNote: "Confira a versão, o carro e a conexão. O ADB não fornece componentes ausentes do sistema.",
      hardLimits: [
        "Faça uma cópia. Não há garantia de recuperação dos dados nem de compatibilidade com bancos e NFC.",
        'Jovi/OriginOS AI, Circle to Search, Google Timeline, WearOS global e eSIM seguem limitados na ROM chinesa.',
        'Bandas físicas 5G/4G ausentes (Europa B20, América do Norte B12/B71 ou 5G n77/n78) não são desbloqueadas por software.',
      ],
      uiChecklist: [
        'Desative otimização de espera noturna em Bateria.',
        'Em Play Services, Google, Gemini, chat e bancos: ative alto consumo em segundo plano, início automático, início associado e trave 3 a 5 apps em Recentes.',
        "Mantenha o teclado seguro para senhas. Confira o idioma e as fontes.",
        'Troque a fonte do sistema para Roboto ou Noto Sans se acentos em negrito falharem.',
        "Teste links da web e da loja. Mantenha as atualizações.",
      ],
      redZoneNote: 'Desativar com.vivo.pem quebra a Google Play e o controle térmico; com.vivo.wallet e com.vivo.nfc mantêm chaves digitais NFC (Tesla, BYD, VinFast, BMW).',
    },
    'oppo-coloros': {
      summary: 'Perfil Beta para OPPO, OnePlus e realme no ColorOS 14 a 17 CN. Requer ativar Desativar monitoramento de permissões no modo USB.',
      adbPrereq: 'Ative Depuração USB e Desativar monitoramento de permissões nas Opções do desenvolvedor.',
      androidAutoNote: "Confira a versão, o carro e a conexão. O ADB não fornece componentes ausentes do sistema.",
      hardLimits: [
        'Algumas builds ColorOS CN limitam o início automático em Configurações a 5 apps; escolha seus top 5 e deixe o restante com o ADB.',
        'Não atualize apps do Google pela App Market chinesa para evitar reset de permissões.',
        'Alguns OnePlus/realme chineses podem ter bloqueio regional; Breeno AI e bandas físicas 5G/4G não mudam por software.',
      ],
      uiChecklist: [
        'Ative Serviços básicos do Google em Usuários e contas.',
        'Desative otimização de espera noturna em Bateria -> Configurações avançadas.',
        'Permita segundo plano e início automático para Play Services e seus 5 apps principais, e trave 3 a 5 em Recentes.',
        "Mantenha o teclado seguro para senhas. Confira o idioma e as fontes.",
      ],
      redZoneNote: 'Não remova com.oplus.athena, com.oplus.battery nem com.finshell.wallet.',
    },
    'xiaomi-hyperos': {
      summary: "HyperOS 1 / 2 / 3. Confira a versão, o carro e a conexão. O ADB não fornece componentes ausentes do sistema.",
      adbPrereq: 'Ative Depuração USB e Depuração USB (Configurações de segurança) com Conta Mi e chip SIM ativo.',
      androidAutoNote: "Confira a versão, o carro e a conexão. O ADB não fornece componentes ausentes do sistema.",
      hardLimits: [
        "Confira a versão, o carro e a conexão. O ADB não fornece componentes ausentes do sistema.",
        'Menus do sistema apenas em chinês e inglês; MoreLocale 2 localiza apps de terceiros e Google.',
        'Desbloqueio de bootloader é restrito e afeta bancos e eID.',
        'HyperAI/XiaoAI e bandas 5G/4G físicas ausentes não mudam por software.',
      ],
      uiChecklist: [
        'Ative Serviços básicos do Google e instale a Play Store pela GetApps.',
        'Ative Início automático, Bateria sem restrições, cadeado em Recentes e em Segurança -> Acelerar defina limpar cache e cortar dados ao bloquear como Nunca.',
        'Revogue msa e System Daemon e desative recomendações nos apps do sistema.',
        "Mantenha o teclado seguro para senhas. Confira o idioma e as fontes.",
      ],
      redZoneNote: 'Remover com.miui.securitycenter, com.xiaomi.finddevice ou com.miui.powerkeeper pode causar bootloop.',
    },
    'honor-magicos': {
      summary: 'Perfil Beta para HONOR MagicOS 8 a 10 CN com chave nativa do Google Play Services e regra dos 3 interruptores.',
      adbPrereq: 'Ative Depuração USB e Permitir depuração ADB no modo somente carregamento.',
      androidAutoNote: "Confira a versão, o carro e a conexão. O ADB não fornece componentes ausentes do sistema.",
      hardLimits: [
        'O MagicOS CN usa YOYO por padrão; sua IA confirma o read-back após mudar para Google/Gemini.',
        'YOYO AI, Circle to Search, WearOS global, eSIM e bandas físicas 5G/4G seguem restritos.',
      ],
      uiChecklist: [
        'Ative Google Play Services e instale a Play Store pela HONOR App Market.',
        'Em Inicialização de apps desative Gerenciar automaticamente e ative os 3 botões manuais.',
        'Ative Permanecer conectado em suspensão e trave 3 a 5 chats em Recentes.',
        "Mantenha o teclado seguro para senhas. Confira o idioma e as fontes.",
      ],
      redZoneNote: 'Mantenha com.hihonor.iaware, com.huawei.powergenie, com.hihonor.systemmanager e com.hihonor.wallet.',
    },
    'generic-aosp': {
      summary: 'Perfil padrão seguro para Nubia, RedMagic MyOS, ZTE, Lenovo ZUI, Meizu Flyme AIOS e novos modelos chineses.',
      adbPrereq: 'Ative Depuração USB nas Opções do desenvolvedor. Zero chaves especulativas ou desinstalações.',
      androidAutoNote: "Confira a versão, o carro e a conexão. O ADB não fornece componentes ausentes do sistema.",
      hardLimits: [
        'Aplica apenas ajustes padrão Android Nível 1 (Doze, AppOps, buckets, voz e Wi-Fi/BLE).',
        'Aparelhos só inglês/chinês usam MoreLocale 2 para traduzir apps.',
        'Bandas físicas 5G/4G ausentes não podem ser adicionadas por software.',
      ],
      uiChecklist: [
        'Ative Serviços básicos do Google em Configurações.',
        'Permita início automático e segundo plano irrestrito para Play Services, mensagens e bancos.',
        'Desative corte de rede noturno e trave 3 a 5 chats em Recentes.',
        "Mantenha o teclado seguro para senhas. Confira o idioma e as fontes.",
      ],
      redZoneNote: 'O modo fallback faz zero remoções e protege o núcleo Android, Play Store, WebView e NFC.',
    },
    'huawei-harmonyos-next': {
      summary: 'Parada obrigatória: o HarmonyOS NEXT removeu completamente o Android/AOSP.',
      adbPrereq: 'Sistema não suportado: arquitetura não AOSP.',
      androidAutoNote: 'Não suportado: sem Android ou Google Mobile Services.',
      hardLimits: [
        'HarmonyOS NEXT não executa comandos Android ADB.',
        'Sua IA identifica automaticamente e interrompe com explicação clara.',
        'HarmonyOS 4.x não traz GMS nativo; ADB sozinho não restaura GMS ou Android Auto.',
      ],
      uiChecklist: [
        'O fluxo Android ADB não se aplica ao HarmonyOS NEXT.',
        'Use os controles nativos do HarmonyOS e da AppGallery.',
      ],
      redZoneNote: 'A execução para antes de gerar qualquer comando.',
    },
  },
  starSection: {
    heading: 'Isso ajudou no seu celular?',
    body: 'O CN Android Optimizer é gratuito e open source (MIT). Se economizou seu tempo ou resolveu as notificações, dar uma estrela no GitHub leva dois segundos e ajuda outras pessoas a encontrarem o projeto.',
    oemCompactBody: 'Gratuito e open source (MIT). Uma estrela no GitHub ajuda outros usuários desta marca a achar este guia seguro.',
    primaryCta: 'Dar estrela no GitHub',
    secondaryCta: 'Relatar problema / Contribuir',
  },
  quickInstall: {
    dialogTitle: 'Instalação rápida em 10 segundos',
    copiedBadge: 'Instrução copiada',
    readyBadge: 'Pronto para instalar',
    subtitle: 'Cole no seu agente de IA para desktop (Antigravity, Claude Code, Cursor, Codex, OpenCode ou Gemini CLI).',
    tabAi: 'Colar na IA',
    tabNpx: 'Comando npx',
    copyAgain: 'Copiar novamente',
    copiedConfirm: 'Copiado',
    copyFailed: 'A área de transferência foi bloqueada. Selecione e copie o texto manualmente.',
    githubNote: 'Open source MIT, diagnóstico somente leitura e sem root. Abra o GitHub para revisar o código e deixar uma estrela se ajudar.',
    openGithubCta: 'Abrir GitHub e dar estrela',
    viewFullGuide: 'Ver guia completo abaixo',
    closeLabel: 'Fechar diálogo de instalação rápida',
    postCopyNudge: 'Útil?',
    postCopyStarLink: 'Dar estrela no GitHub',
  },
  footer: {
    tagline: 'Skill IA open-source em linguagem simples para celulares Android chineses importados no mundo todo.',
    metaLine: "MIT · 3.1.0 · Python 3.9+",
    oemGuidesHeading: 'Guias por Marca',
    surfacesHeading: 'Superfícies IA e Descoberta',
    languagesHeading: 'Idiomas',
    mdTwinLabel: 'Markdown da página (.md)',
  },
};
