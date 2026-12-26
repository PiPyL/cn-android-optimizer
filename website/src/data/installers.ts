export interface AgentInstallTarget {
  id: string;
  name: string;
  unixPath: string;
  windowsPath: string;
}

export const AI_INSTALL_PROMPT =
  "Install the cn-android-optimizer skill from https://github.com/PiPyL/cn-android-optimizer for my AI agent, and let me know when you're ready to help with my phone.";

export const NPX_INSTALL_COMMAND = 'npx skills add PiPyL/cn-android-optimizer -g';

export const AGENT_INSTALL_TARGETS: AgentInstallTarget[] = [
  {
    id: 'antigravity',
    name: 'Antigravity',
    unixPath: '$HOME/.gemini/config/skills/cn-android-optimizer',
    windowsPath: '$env:USERPROFILE\\.gemini\\config\\skills\\cn-android-optimizer',
  },
  {
    id: 'claude',
    name: 'Claude Code',
    unixPath: '$HOME/.claude/skills/cn-android-optimizer',
    windowsPath: '$env:USERPROFILE\\.claude\\skills\\cn-android-optimizer',
  },
  {
    id: 'cursor',
    name: 'Cursor',
    unixPath: '$HOME/.cursor/skills/cn-android-optimizer',
    windowsPath: '$env:USERPROFILE\\.cursor\\skills\\cn-android-optimizer',
  },
  {
    id: 'codex',
    name: 'OpenAI Codex CLI',
    unixPath: '$HOME/.codex/skills/cn-android-optimizer',
    windowsPath: '$env:USERPROFILE\\.codex\\skills\\cn-android-optimizer',
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    unixPath: '$HOME/.config/opencode/skills/cn-android-optimizer',
    windowsPath: '$env:USERPROFILE\\.config\\opencode\\skills\\cn-android-optimizer',
  },
  {
    id: 'gemini',
    name: 'Gemini CLI',
    unixPath: '$HOME/.gemini/skills/cn-android-optimizer',
    windowsPath: '$env:USERPROFILE\\.gemini\\skills\\cn-android-optimizer',
  },
  {
    id: 'universal',
    name: '.agents/skills',
    unixPath: '$HOME/.agents/skills/cn-android-optimizer',
    windowsPath: '$env:USERPROFILE\\.agents\\skills\\cn-android-optimizer',
  },
];

export function buildInstallSnippet(
  target: AgentInstallTarget,
  platform: 'unix' | 'windows'
): string {
  if (platform === 'unix') {
    const parent = target.unixPath.replace(/\/cn-android-optimizer$/, '');
    return [
      `mkdir -p "${parent}"`,
      `git clone --depth 1 https://github.com/PiPyL/cn-android-optimizer.git "${target.unixPath}"`,
    ].join('\n');
  }
  return [
    '$TmpSrc = Join-Path $env:TEMP "cn-android-optimizer-install"',
    'if (Test-Path $TmpSrc) { Remove-Item -Recurse -Force $TmpSrc }',
    'git clone --depth 1 https://github.com/PiPyL/cn-android-optimizer.git $TmpSrc',
    `$Dst = "${target.windowsPath}"`,
    'New-Item -ItemType Directory -Force -Path (Split-Path -Parent $Dst) | Out-Null',
    'if (Test-Path $Dst) { Remove-Item -Recurse -Force $Dst }',
    'Copy-Item -Recurse -Force $TmpSrc $Dst',
    'Remove-Item -Recurse -Force $TmpSrc',
  ].join('\n');
}

export const ADB_PREREQ_COMMANDS = {
  macos: 'brew install android-platform-tools',
  windows: 'winget install Google.PlatformTools',
  linux: 'sudo apt install android-tools-adb',
};
