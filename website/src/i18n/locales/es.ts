import type { LocaleDictionary } from '../types';

export const es: LocaleDictionary = {
  meta: {
    title: 'CN Android Optimizer: Optimiza tu Android Chino Solo Chateando',
    description: "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. Diagnóstico de solo lectura. Revisar antes de aplicar.",
    ogSubtitle: 'Skill IA global sin root para móviles Android chinos importados, en 10 segundos',
  },
  nav: {
    prompts: 'Qué Pedir',
    install: 'Instalar',
    oems: 'Teléfonos',
    safety: 'Seguridad',
    faq: 'FAQ',
    github: 'GitHub',
    starShort: 'Estrella',
    starAria: 'Deja una estrella a cn-android-optimizer en GitHub',
    languageLabel: 'Idioma',
    menuLabel: 'Abrir menú de navegación',
  },
  statusLabels: {
    verified: 'Verificado',
    beta: 'Beta',
    fallback: 'Respaldo AOSP',
    unsupported: 'No compatible',
  },
  hero: {
    eyebrow: 'Skill Open-Source para Agentes IA',
    headline: 'Arregla tu Android chino importado solo chateando con tu IA.',
    subhead:
      "vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, HONOR. Diagnóstico de solo lectura. Revisar antes de aplicar.",
    primaryCta: 'Instalar en 10 Segundos',
    secondaryCta: 'Ver Mensajes de Ejemplo',
    chatCardHeader: 'De lenguaje cotidiano a acciones verificadas',
    chatCardBadge: "ADB · Diagnóstico de solo lectura",
    userSaysLabel: 'Solo dile a tu IA',
    userSaysQuote:
      '"Mi vivo chino retrasa las notificaciones de WhatsApp y del banco y pierde batería por la noche. Ayúdame a arreglarlo sin riesgos."',
    specRows: [
      {
        step: '01',
        label: 'Chequeo de solo lectura',
        value: 'Revisa tu teléfono primero sin modificar ningún ajuste',
        status: 'CERO CAMBIOS',
      },
      {
        step: '02',
        label: 'Aprobación en lenguaje claro',
        value: 'Te explica exactamente qué ajustar y espera tu visto bueno',
        status: 'TÚ DECIDES',
      },
      {
        step: '03',
        label: "Cambios registrados",
        value: "Guarda los valores iniciales y los comprueba tras restaurarlos.",
        status: "LOG",
      },
      {
        step: '04',
        label: 'Salida segura para Banca e ID digital',
        value: "Desactiva la depuración y restablece la seguridad antes de probar la banca.",
        status: 'VERIFICADO',
      },
    ],
    specFooter: 'Funciona con cable USB, Depuración inalámbrica Android 11+ en Wi-Fi de confianza (tu IA ofrece instalar ADB) o totalmente sin PC.',
  },
  pageActions: {
    groupLabel: 'Acciones de página e IA de escritorio',
    copyMarkdown: 'Copiar Markdown',
    viewMarkdown: 'Ver .md',
    copyUrl: 'Copiar URL',
    openInAi: 'Abrir en IA de escritorio',
    desktopOnlyNote:
      'Solo apps de escritorio. El chat web (chatgpt.com, claude.ai, gemini.google.com) no instala skills ni ejecuta USB/ADB.',
    openAntigravity: 'Antigravity Desktop',
    openClaudeDesktop: 'Claude Desktop (Code)',
    openCursorDesktop: 'Cursor Desktop',
    openCodexDesktop: 'Codex / ChatGPT Desktop',
    copyAgentPrompt: 'Copiar mensaje para otros agentes de escritorio',
    share: 'Compartir',
    copiedMarkdown: 'Markdown copiado al portapapeles.',
    copiedUrl: 'URL canónica copiada.',
    copiedAgentPrompt: 'Mensaje copiado. Pégalo en tu agente de IA de escritorio.',
    openingDesktopHint:
      'Abriendo la app de escritorio y copiando el mensaje de respaldo. Si no se abre, instala la app o pégalo en tu agente local.',
    copyFailed: 'Acceso al portapapeles bloqueado. Copia el texto manualmente abajo.',
    manualCopyLabel: 'Texto para copia manual',
  },
  promptsSection: {
    heading: 'Solo dile a tu IA qué te molesta de tu teléfono.',
    subhead:
      'Chatea en cualquier idioma. Tu IA responde con palabras sencillas, usa los nombres exactos de tus menús y se encarga de lo técnico. Haz clic para copiar.',
    copyPrompt: 'Copiar Mensaje',
    copiedPrompt: 'Mensaje copiado.',
    items: [
      {
        id: 'notifications',
        category: 'Notificaciones retrasadas',
        prompt:
          'Mi teléfono vivo chino no muestra notificaciones de WhatsApp, Telegram ni de mi banco hasta que abro las apps.',
      },
      {
        id: 'voice',
        category: 'Voz, Gemini y Android Auto',
        prompt:
          'La búsqueda por voz de Google Maps y Gemini no escuchan mi micrófono en el móvil ni en Android Auto.',
      },
      {
        id: 'battery',
        category: 'Gasto nocturno y anuncios chinos',
        prompt:
          'Mi Redmi pierde 15% de batería por la noche y muestra anuncios chinos. Ayúdame a limpiarlo de forma segura.',
      },
      {
        id: 'play',
        category: 'Play Store, idioma y fuentes',
        prompt:
          'Configura Google Play Store bien, evita que la tienda china intercepte enlaces y arregla el idioma y las fuentes en negrita.',
      },
      {
        id: 'nopc',
        category: 'Sin cable USB / Sin PC',
        prompt:
          'Tengo un OPPO ColorOS chino y no tengo cable ni ordenador. Dame la lista paso a paso para ajustar directo en el móvil.',
      },
      {
        id: 'undo',
        category: "Cambios registrados",
        prompt:
          "Rollback. Conserva la carpeta para restaurar ajustes en el mismo dispositivo y versión. Los datos y cambios manuales se recuperan aparte.",
      },
    ],
  },
  installSection: {
    eyebrow: 'Instalación en 10 Segundos',
    heading: 'Instálalo sin abrir una terminal.',
    subhead: 'Elige el método más cómodo. Después solo escribe lo que necesitas en el chat.',
    option1Badge: 'Opción 1 · La más fácil (Sin Terminal)',
    option1Title: 'Pega una frase en tu agente IA',
    option1Desc:
      'Funciona en Antigravity, Claude Code, Cursor, OpenAI Codex CLI, OpenCode y Gemini CLI. Tu IA instala el skill automáticamente y te guía.',
    option1Button: 'Copiar Frase de Instalación',
    option1Copied: 'Frase copiada.',
    option2Badge: 'Opción 2 · Un solo comando',
    option2Title: 'Detecta e instala para todos tus agentes IA',
    option2Desc: 'Usa skills.sh para vincular el skill globalmente en un paso.',
    option2Button: 'Copiar Comando',
    option2Copied: 'Comando copiado.',
    option3Toggle: 'Opción 3: Clonación manual de GitHub, descarga ZIP o requisitos técnicos',
    option3Desc: '¿Prefieres instalación manual? Selecciona tu agente IA para copiar el comando.',
    zipWarningTitle: '¿Descargas un ZIP desde GitHub?',
    zipWarningBody:
      'GitHub nombra la carpeta extraída como cn-android-optimizer-main. Renómbrala a cn-android-optimizer para que SKILL.md quede directamente en cn-android-optimizer/SKILL.md.',
    unixTab: 'macOS / Linux',
    windowsTab: 'Windows PowerShell',
    copySnippet: 'Copiar Script Manual',
    copiedSnippet: 'Script copiado.',
    prereqHeading: 'Sobre USB, Depuración inalámbrica y ADB',
    autoAdbNote:
      'No necesitas instalar ADB antes. Al chatear, tu IA te ofrece instalar Android Platform-Tools automáticamente si falta, funciona por cable USB o Depuración inalámbrica Android 11+ en Wi-Fi de confianza (nunca adb tcpip 5555), o pasa directo al modo sin PC.',
    onDeviceNote:
      'Sin cable USB, los teléfonos Android 11+ en Wi-Fi de confianza pueden conectarse por Depuración inalámbrica (adb pair y adb connect, con enlace de hardware ro.serialno para que verify y rollback sigan funcionando si cambia el puerto tras reiniciar), o usar la guía manual sin PC. Revisa de nuevo tras una actualización OTA.',
  },
  definition: {
    heading: 'Cómo funciona en 4 pasos transparentes.',
    passage:
      "CN Android Optimizer 3.1.0 (MIT, Python 3.9+). Revisar antes de aplicar. Guarda los valores iniciales y los comprueba tras restaurarlos. Los ajustes globales y Doze pueden afectar a otros perfiles. Haz una copia. No se garantiza la recuperación de datos ni la compatibilidad con banca o NFC.",
    howItWorksHeading: 'Qué hace tu IA después de enviar tu mensaje',
    howItWorksSteps: [
      {
        step: '01',
        title: 'Cuentas el problema',
        detail: 'Tu IA pregunta si prefieres optimización por cable USB o Depuración inalámbrica Android 11+ en Wi-Fi de confianza (ofreciendo instalar adb), o una lista manual en el teléfono.',
      },
      {
        step: '02',
        title: 'Chequeo de solo lectura',
        detail: 'Aún no se toca nada. Tu IA revisa el teléfono y muestra un resumen claro de lo que realmente necesita ajuste.',
      },
      {
        step: '03',
        title: "Revisar antes de aplicar",
        detail: "Guarda los valores iniciales y los comprueba tras restaurarlos.",
      },
      {
        step: '04',
        title: 'Lista corta en el móvil y salida segura',
        detail: "Desactiva la depuración y restablece la seguridad antes de probar la banca.",
      },
    ],
    specs: [
      { value: '0 Root', label: "Diagnóstico de solo lectura", detail: "Revisar antes de aplicar" },
      { value: '10 Seg', label: 'Sin Terminal', detail: 'Pega 1 frase en tu agente IA' },
      { value: "LOG", label: "Cambios registrados", detail: "Guarda los valores iniciales y los comprueba tras restaurarlos." },
      { value: "ADB", label: "Solo lo elegido", detail: "Diagnóstico de solo lectura" },
    ],
  },
  simulator: {
    eyebrow: 'Comprobador de Teléfonos y Generador de Mensajes',
    heading: 'Comprueba tu marca y genera el mensaje exacto para tu IA.',
    subhead:
      'Elige tu teléfono y marca lo que quieres arreglar. Verás límites honestos, apps protegidas y el texto listo para pegar en tu IA (o modo CLI para desarrolladores).',
    selectOemLabel: '1. Selecciona tu marca',
    workflowLabel: '2. Elige cómo prefieres hacerlo',
    workflowAi: 'Pedir a tu IA (Más fácil)',
    workflowNoPc: 'Lista sin PC',
    workflowCli: 'CLI Desarrollador',
    cliPlatformUnix: 'macOS / Linux',
    cliPlatformWindows: 'Windows PowerShell',
    issuesLabel: '3. Marca lo que quieres arreglar',
    issues: {
      notifications: 'Notificaciones retrasadas de WhatsApp, Telegram o banca',
      voice: 'Micrófono de Google Maps / Gemini y Android Auto',
      batteryAds: 'Consumo nocturno de batería y anuncios chinos',
      playLinks: 'Google Play Store y tienda china interceptando enlaces',
      localeFonts: 'Idioma de apps (MoreLocale 2), negritas y Teclado seguro',
      gps: 'Desviación de GPS en Google Maps en ciudad',
      wirelessAdb: 'Usar Depuración inalámbrica Android 11+ en Wi-Fi de confianza (sin cable USB)',
      noCable: 'No tengo cable USB ni PC (dame solo pasos en el teléfono)',
    },
    aiPromptHeading: 'Mensaje listo para copiar y pegar en tu IA',
    aiPromptTemplate:
      'Tengo un teléfono chino {brand} ({os}). Usa cn-android-optimizer para ayudarme a corregir de forma segura: {issues}. Explícalo con palabras sencillas, pregúntame antes de cambiar algo y mantén seguras mis apps bancarias y actualizaciones OTA.',
    aiPromptWirelessNote:
      'Quiero conectarme mediante Depuración inalámbrica Android 11+ en mi Wi-Fi doméstica de confianza (adb pair y adb connect, sin cable USB).',
    aiPromptNoCableNote: 'No tengo ordenador ni cable USB, usa el modo manual sin PC.',
    copyPrompt: 'Copiar Mensaje para IA',
    copiedPrompt: 'Mensaje copiado.',
    modeLabel: 'Modo de optimización',
    flagsLabel: 'Flags CLI combinables',
    modes: {
      focused: "focused (Solo lo elegido)",
      balanced: "balanced (M3 + M7)",
      notifications: 'notifications (Solo M3)',
      battery: "battery (Solo consejos)",
      voice: 'voice (Solo M6 voz)',
      all: 'all (M1 + M2 + M3 + M6 + M7)',
    },
    flagLabels: {
      fixVoice: '--fix-voice (Voz Gemini / Maps)',
      fixPlayLinks: '--fix-play-links (Abrir en Play Store)',
      fixGps: '--fix-gps (Precisión GPS Maps)',
      grantMoreLocale2: '--grant-morelocale2 (Idioma en apps)',
      debloatSafe: "--debloat-safe + --recovery-record",
      oemTweaks: '--oem-tweaks (Claves OEM verificadas)',
    },
    adbPrereqHeading: 'Nota USB / ADB inalámbrico para esta marca',
    clonedAppHeading: 'Menú de apps clonadas',
    androidAutoHeading: 'Realidad sobre Android Auto',
    hardLimitsHeading: 'Límites reales (Sin promesas falsas)',
    redZoneHeading: 'Paquetes del sistema protegidos (Nunca tocados)',
    commandsHeading: 'Flujo CLI para desarrolladores (Sonda -> Plan -> Aplicar -> Revertir)',
    noPcHeading: 'Lista paso a paso en el teléfono (Sin PC)',
    unsupportedHeading: 'Parada estricta: Sistema no AOSP',
    copyCommand: 'Copiar comandos',
    copiedCommand: 'Comandos copiados.',
    openFullGuide: 'Abrir guía completa de la marca',
  },
  oemTable: {
    heading: 'Marcas chinas compatibles y estado real',
    colOem: 'Marca',
    colOs: 'Familia ROM China',
    colStatus: 'Estado',
    colClone: 'Apps Clonadas',
    colAa: 'Soporte Android Auto',
    colGuide: 'Guía completa',
    aaValues: {
      present: 'Stub SYSTEM presente (OriginOS 5/6)',
      varies: 'Varía según versión (sondeo en vivo)',
      missing: 'Sin stub SYSTEM en ROM china',
      unsupported: 'No AOSP (No compatible)',
    },
    readGuide: 'Ver guía',
    unsupportedLabel: 'Parada estricta',
  },
  modulesSection: {
    heading: 'Siete capacidades que tu IA coordina automáticamente.',
    subhead: 'No tienes que aprender comandos. Tu IA activa solo lo que el chequeo real de tu teléfono necesita.',
    featuredTag: 'Lo más solicitado',
    items: [
      {
        code: 'M3',
        title: 'Notificaciones al instante, Relojes y Apps Clonadas',
        summary:
          "Prueba mensajes y llamadas por separado y repite tras reiniciar.",
        flags: '--mode balanced | --keep-apps | *#*#426#*#*',
      },
      {
        code: 'M6',
        title: 'Voz, Gemini y Android Auto (Cuando lo pides)',
        summary:
          "Comprueba la versión, el coche y la conexión. ADB no añade componentes del sistema ausentes.",
        flags: '--fix-voice | --mode voice | --grant-assistant-personal-perms',
      },
      {
        code: 'M1',
        title: 'Google Play Store y Enlaces',
        summary: "Prueba los enlaces web y de tienda. Mantén las actualizaciones.",
        flags: '--fix-play-links',
      },
      {
        code: 'M2',
        title: 'Idioma de Apps, Fuentes en Negrita y Teclado',
        summary:
          "Mantén el teclado seguro para contraseñas. Revisa el idioma y las fuentes.",
        flags: '--grant-morelocale2',
      },
      {
        code: 'M4',
        title: 'Limpieza Segura de Bloatware y Anuncios Chinos',
        summary: "Se requiere aprobación. Se conserva la tienda original. La eliminación automática exige un registro de recuperación de esta versión.",
        flags: '--debloat-safe | --debloat-pkgs',
      },
      {
        code: 'M5',
        title: 'Precisión GPS, VoLTE/5G y Bloqueo Regional',
        summary: 'Mejora la señal GPS urbana en Google Maps y distingue el VoLTE por software de las bandas 5G/4G ausentes en hardware.',
        flags: '--fix-gps',
      },
      {
        code: 'M7',
        title: 'Diagnóstico Real de Batería e Investigación OWASP LLM01',
        summary: 'Lee estadísticas reales de consumo de tu unidad y valida soluciones para ROMs nuevas bajo reglas JSON estrictas.',
        flags: '--mode battery | check_freshness.py | validate_actions.py',
      },
    ],
  },
  safetySection: {
    eyebrow: 'Seguro por Diseño',
    heading: "Revisar antes de aplicar",
    subhead: "Haz una copia. No se garantiza la recuperación de datos ni la compatibilidad con banca o NFC.",
    steps: [
      {
        number: '01',
        title: 'Inspecciona primero, nunca adivina',
        detail: 'Lee tus apps, permisos y ajustes reales antes de proponer cambios.',
      },
      {
        number: '02',
        title: 'Bloqueo Red-Zone de sistema',
        detail:
          'Impide tocar gestores de energía núcleo (com.vivo.pem, com.miui.securitycenter, com.oplus.battery, com.hihonor.iaware), launchers, Play Store, WebView y carteras NFC.',
      },
      {
        number: '03',
        title: "User 0 · Doze",
        detail: "Los ajustes globales y Doze pueden afectar a otros perfiles.",
      },
      {
        number: '04',
        title: 'Verificación Read-Back en vivo',
        detail: "Guarda los valores iniciales y los comprueba tras restaurarlos.",
      },
      {
        number: '05',
        title: 'Privacidad global y salida segura bancaria',
        detail: "Desactiva la depuración y restablece la seguridad antes de probar la banca.",
      },
    ],
    ecosystemHeading: 'Ecosistema global de apps integrado',
    ecosystemSubhead: 'Listo para bancos, pagos, mensajería, relojes y llaves de coche de todo el mundo. Solo nombra tu banco local en el chat para protegerlo.',
    bankingLabel: 'Banca y Billeteras Globales',
    globalMessagingLabel: 'Mensajería Global',
    wearablesLabel: 'Relojes y Llaves Digitales EV',
  },
  faqSection: {
    heading: 'Preguntas frecuentes, respuestas claras',
    subhead: 'Todo lo que necesitan usuarios no técnicos y motores de respuesta IA.',
    items: [
      {
        question: '¿Necesito saber usar la terminal o programar para usar CN Android Optimizer?',
        answer:
          'No. Pega una sola frase en Antigravity, Claude Code, Cursor, Codex CLI, OpenCode o Gemini CLI para instalarlo y luego chatea en tu idioma sobre lo que quieres mejorar. Tu IA ofrece instalar adb automáticamente para cable USB o Depuración inalámbrica Android 11+ en Wi-Fi de confianza, o te da una lista manual sin PC.',
      },
      {
        question: '¿Afectará mis datos, apps bancarias, ID digital o actualizaciones OTA?',
        answer:
          "Haz una copia. No se garantiza la recuperación de datos ni la compatibilidad con banca o NFC. Desactiva la depuración y restablece la seguridad antes de probar la banca.",
      },
      {
        question: '¿Puede ADB activar Android Auto en Xiaomi HyperOS China ROM?',
        answer:
          "Comprueba la versión, el coche y la conexión. ADB no añade componentes del sistema ausentes.",
      },
      {
        question: '¿Qué pasa si no tengo cable USB o no quiero conectar el móvil al PC?',
        answer:
          'En Android 11+ con Wi-Fi doméstica de confianza puedes conectar sin cable mediante Depuración inalámbrica (adb pair y adb connect; el enlace por serial de hardware mantiene verify y rollback tras cambiar el puerto al reiniciar y nunca usa adb tcpip 5555). Si no usas PC, sigue la guía manual del teléfono y vuelve a comprobar tras una actualización OTA.',
      },
      {
        question: '¿Por qué Huawei HarmonyOS NEXT no es compatible?',
        answer:
          'HarmonyOS NEXT eliminó Android/AOSP y las herramientas ADB estándar. Tu IA lo detecta automáticamente y se detiene con una explicación clara.',
      },
      {
        question: '¿Cómo puedo deshacer todo más adelante?',
        answer:
          "Conserva la carpeta para restaurar ajustes en el mismo dispositivo y versión. Los datos y cambios manuales se recuperan aparte. Guarda los valores iniciales y los comprueba tras restaurarlos.",
      },
    ],
  },
  oemPage: {
    breadcrumbHome: 'Inicio',
    breadcrumbOems: 'Teléfonos',
    titleTemplate: 'Guía sin root para {brand} ({os})',
    descriptionTemplate:
      'Configuración con IA en lenguaje sencillo, requisitos USB, lista Red-Zone protegida, límites reales y checklist manual para {brand} ({os}).',
    verifiedSdkLabel: 'Verificado hasta Android SDK',
    clonedFeatureLabel: 'Menú de apps clonadas',
    adbPrereqTitle: 'Notas USB / ADB inalámbrico de la marca',
    hardLimitsTitle: 'Límites reales (Leer primero)',
    redZoneTitle: 'Lista Red-Zone protegida',
    redZoneSubtitle: "Haz una copia. No se garantiza la recuperación de datos ni la compatibilidad con banca o NFC.",
    safeTweaksTitle: 'Claves OEM seguras verificadas (--oem-tweaks)',
    safeTweaksColKey: 'Clave',
    safeTweaksColSafe: 'Valor seguro',
    safeTweaksColRollback: "Cambios registrados",
    safeTweaksColEffect: 'Efecto',
    debloatTitle: "--debloat-safe + --recovery-record",
    debloatNote: "Se requiere aprobación. Se conserva la tienda original. La eliminación automática exige un registro de recuperación de esta versión.",
    cliTitle: 'Referencia CLI para desarrolladores (Opcional)',
    uiChecklistTitle: 'Checklist toque a toque en el teléfono',
    exitGateTitle: 'Recordatorio de salida segura para Banca e ID digital',
    exitGateBody: "Desactiva la depuración y restablece la seguridad antes de probar la banca.",
    otherOemsTitle: 'Otras marcas compatibles',
    backHome: 'Volver al resumen',
  },
  oems: {
    'vivo-originos': {
      summary: "OriginOS 4 / 5 / 6. Revisar antes de aplicar. Los ajustes globales y Doze pueden afectar a otros perfiles.",
      adbPrereq: "设置 → 系统管理 → 开发者选项 → USB 调试. Desactiva la depuración y restablece la seguridad antes de probar la banca.",
      androidAutoNote: "Comprueba la versión, el coche y la conexión. ADB no añade componentes del sistema ausentes.",
      hardLimits: [
        "Haz una copia. No se garantiza la recuperación de datos ni la compatibilidad con banca o NFC.",
        'Jovi/OriginOS CN AI, Circle to Search, Google Timeline, WearOS global y eSIM siguen limitados por la ROM china.',
        'Las bandas físicas 5G/4G ausentes (Europa B20, Norteamérica B12/B71 o 5G n77/n78) no pueden activarse por software.',
      ],
      uiChecklist: [
        'Desactiva la optimización de espera nocturna en Batería.',
        'En Play Services, Google, Gemini, mensajería y banca: activa alto consumo en segundo plano, inicio automático, inicio asociado y fija 3 a 5 chats en Recientes.',
        "Mantén el teclado seguro para contraseñas. Revisa el idioma y las fuentes.",
        'Cambia la fuente del sistema a Roboto o Noto Sans si las tildes en negrita se deforman.',
        "Prueba los enlaces web y de tienda. Mantén las actualizaciones.",
      ],
      redZoneNote: 'Tocar com.vivo.pem rompe Google Play y el control térmico; com.vivo.wallet y com.vivo.nfc gestionan llaves digitales NFC (Tesla, BYD, VinFast, BMW).',
    },
    'oppo-coloros': {
      summary: 'Perfil Beta para OPPO, OnePlus y realme con ColorOS 14 a 17 CN. Requiere activar Desactivar supervisión de permisos en modo USB.',
      adbPrereq: 'Activa Depuración USB y Desactivar supervisión de permisos en Opciones de desarrollador.',
      androidAutoNote: "Comprueba la versión, el coche y la conexión. ADB no añade componentes del sistema ausentes.",
      hardLimits: [
        'Algunas builds ColorOS CN limitan el inicio automático en Ajustes a 5 apps; prioriza las 5 principales y deja el resto a ADB.',
        'Evita actualizar apps de Google desde App Market chino porque puede restablecer permisos de fondo.',
        'Algunas unidades chinas OnePlus/realme tienen bloqueo regional; Breeno AI y bandas físicas 5G/4G no cambian por software.',
      ],
      uiChecklist: [
        'Activa Servicios básicos de Google en Usuarios y cuentas.',
        'Desactiva Optimización de espera nocturna en Batería -> Ajustes avanzados.',
        'Permite segundo plano e inicio automático en Play Services y tus 5 apps clave, y fija 3 a 5 chats en Recientes.',
        "Mantén el teclado seguro para contraseñas. Revisa el idioma y las fuentes.",
      ],
      redZoneNote: 'No elimines com.oplus.athena, com.oplus.battery ni com.finshell.wallet.',
    },
    'xiaomi-hyperos': {
      summary: "HyperOS 1 / 2 / 3. Comprueba la versión, el coche y la conexión. ADB no añade componentes del sistema ausentes.",
      adbPrereq: 'Activa Depuración USB y Depuración USB (Ajustes de seguridad) con cuenta Mi y SIM activa.',
      androidAutoNote: "Comprueba la versión, el coche y la conexión. ADB no añade componentes del sistema ausentes.",
      hardLimits: [
        "Comprueba la versión, el coche y la conexión. ADB no añade componentes del sistema ausentes.",
        'Los menús del sistema están en chino e inglés; MoreLocale 2 traduce las apps de terceros y Google.',
        'El desbloqueo de bootloader está restringido y afecta a apps bancarias y eID.',
        'HyperAI/XiaoAI y las bandas 5G/4G faltantes no se añaden por software.',
      ],
      uiChecklist: [
        'Activa Servicios básicos de Google e instala Play Store desde GetApps.',
        'Activa Inicio automático, Batería sin restricciones, candado en Recientes y en Seguridad -> Velocidad pon limpiar caché y cortar datos al bloquear en Nunca.',
        'Revoca msa y System Daemon y desactiva recomendaciones en apps del sistema.',
        "Mantén el teclado seguro para contraseñas. Revisa el idioma y las fuentes.",
      ],
      redZoneNote: 'Tocar com.miui.securitycenter, com.xiaomi.finddevice o com.miui.powerkeeper puede causar bootloops.',
    },
    'honor-magicos': {
      summary: 'Perfil Beta para HONOR MagicOS 8 a 10 CN con interruptor nativo de Google Play Services y regla de 3 interruptores.',
      adbPrereq: 'Activa Depuración USB y Permitir depuración ADB en modo solo carga.',
      androidAutoNote: "Comprueba la versión, el coche y la conexión. ADB no añade componentes del sistema ausentes.",
      hardLimits: [
        'MagicOS CN usa YOYO por defecto; tu IA verifica el cambio real al pasar a Google/Gemini.',
        'YOYO AI, Circle to Search, WearOS global, eSIM y bandas físicas 5G/4G siguen restringidos.',
      ],
      uiChecklist: [
        'Activa Google Play Services e instala Play Store desde HONOR App Market.',
        'En Inicio de aplicaciones desactiva Gestión automática y activa los 3 interruptores manuales.',
        'Activa Mantener conexión en suspensión y fija 3 a 5 chats en Recientes.',
        "Mantén el teclado seguro para contraseñas. Revisa el idioma y las fuentes.",
      ],
      redZoneNote: 'Conserva com.hihonor.iaware, com.huawei.powergenie, com.hihonor.systemmanager y com.hihonor.wallet.',
    },
    'generic-aosp': {
      summary: 'Perfil estándar seguro para Nubia, RedMagic MyOS, ZTE, Lenovo ZUI, Meizu Flyme AIOS y modelos chinos nuevos.',
      adbPrereq: 'Activa Depuración USB en Opciones de desarrollador. Sin claves propietarias especulativas ni desinstalaciones.',
      androidAutoNote: "Comprueba la versión, el coche y la conexión. ADB no añade componentes del sistema ausentes.",
      hardLimits: [
        'Solo aplica ajustes estándar Android Nivel 1 (Doze, AppOps, buckets, voz y escaneo Wi-Fi/BLE).',
        'Modelos solo inglés/chino usan MoreLocale 2 para traducir apps.',
        'Las bandas físicas 5G/4G faltantes no se añaden por software.',
      ],
      uiChecklist: [
        'Activa Servicios básicos de Google en Ajustes.',
        'Permite inicio automático y segundo plano sin restricciones para Play Services, mensajería y banca.',
        'Desactiva el corte de red nocturno y fija 3 a 5 chats en Recientes.',
        "Mantén el teclado seguro para contraseñas. Revisa el idioma y las fuentes.",
      ],
      redZoneNote: 'El modo respaldo hace cero desinstalaciones y protege el núcleo Android, Play Store, WebView y NFC.',
    },
    'huawei-harmonyos-next': {
      summary: 'Parada estricta: HarmonyOS NEXT eliminó Android/AOSP por completo.',
      adbPrereq: 'Sistema no compatible: arquitectura no AOSP.',
      androidAutoNote: 'No compatible: sin Android ni servicios de Google.',
      hardLimits: [
        'HarmonyOS NEXT no admite comandos Android ADB.',
        'Tu IA lo detecta automáticamente y se detiene con una explicación clara.',
        'HarmonyOS 4.x carece de GMS nativo; ADB por sí solo no restaura GMS ni Android Auto.',
      ],
      uiChecklist: [
        'Los pasos Android ADB no aplican a HarmonyOS NEXT.',
        'Usa los ajustes nativos de HarmonyOS y AppGallery.',
      ],
      redZoneNote: 'La ejecución se detiene antes de generar cualquier comando.',
    },
  },
  starSection: {
    heading: '¿Te ayudó con tu teléfono?',
    body: 'CN Android Optimizer es gratis y de código abierto (MIT). Si te ahorró tiempo o arregló tus notificaciones, dejar una estrella en GitHub toma dos segundos y ayuda a otros usuarios a encontrarlo.',
    oemCompactBody: 'Gratis y código abierto (MIT). Una estrella en GitHub ayuda a otros dueños de esta marca a encontrar esta guía segura.',
    primaryCta: 'Dar estrella en GitHub',
    secondaryCta: 'Reportar problema / Contribuir',
  },
  quickInstall: {
    dialogTitle: 'Instalación rápida en 10 segundos',
    copiedBadge: 'Instrucción copiada',
    readyBadge: 'Listo para instalar',
    subtitle: 'Pega esto en tu agente de IA de escritorio (Antigravity, Claude Code, Cursor, Codex, OpenCode o Gemini CLI).',
    tabAi: 'Pegar en IA',
    tabNpx: 'Comando npx',
    copyAgain: 'Copiar de nuevo',
    copiedConfirm: 'Copiado',
    copyFailed: 'El portapapeles está bloqueado. Selecciona y copia el texto manualmente.',
    githubNote: 'Código abierto MIT, diagnóstico de solo lectura y sin root. Abre GitHub para revisar el código y dejar una estrella si te ayuda.',
    openGithubCta: 'Abrir GitHub y dar estrella',
    viewFullGuide: 'Ver guía completa abajo',
    closeLabel: 'Cerrar diálogo de instalación rápida',
    postCopyNudge: '¿Útil?',
    postCopyStarLink: 'Dar estrella en GitHub',
  },
  footer: {
    tagline: 'Skill IA open-source en lenguaje sencillo para teléfonos Android chinos importados en todo el mundo.',
    metaLine: "MIT · 3.1.0 · Python 3.9+",
    oemGuidesHeading: 'Guías por Marca',
    surfacesHeading: 'Superficies IA y Descubrimiento',
    languagesHeading: 'Idiomas',
    mdTwinLabel: 'Markdown de página (.md)',
  },
};
