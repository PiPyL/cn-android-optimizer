'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  MessageSquareText,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { OEM_SPECS, SIMULATOR_OEM_ORDER, type SimulatorOemId } from '@/data/oems';
import type { LocaleDictionary } from '@/i18n/types';
import { oemPath, type Locale } from '@/lib/site';

type ModeKey = 'focused' | 'balanced' | 'notifications' | 'battery' | 'voice' | 'all';
type WorkflowKey = 'ai' | 'nopc' | 'cli';
type CliPlatformKey = 'unix' | 'windows';
type IssueKey =
  | 'notifications'
  | 'voice'
  | 'batteryAds'
  | 'playLinks'
  | 'localeFonts'
  | 'gps'
  | 'wirelessAdb'
  | 'noCable';
type FlagKey =
  | 'fixVoice'
  | 'fixPlayLinks'
  | 'fixGps'
  | 'grantMoreLocale2'
  | 'debloatSafe'
  | 'oemTweaks';

const ISSUE_ORDER: IssueKey[] = [
  'notifications',
  'batteryAds',
  'voice',
  'playLinks',
  'localeFonts',
  'gps',
  'wirelessAdb',
  'noCable',
];

const FLAG_CLI: Record<FlagKey, string> = {
  fixVoice: '--fix-voice',
  fixPlayLinks: '--fix-play-links',
  fixGps: '--fix-gps',
  grantMoreLocale2: '--grant-morelocale2',
  debloatSafe: '--debloat-safe --recovery-record work/recovery.json',
  oemTweaks: '--oem-tweaks',
};

interface OemSimulatorProps {
  locale: Locale;
  simulator: LocaleDictionary['simulator'];
  statusLabels: LocaleDictionary['statusLabels'];
  oemsCopy: LocaleDictionary['oems'];
}

export function OemSimulator({
  locale,
  simulator,
  statusLabels,
  oemsCopy,
}: OemSimulatorProps) {
  const [selectedOem, setSelectedOem] = useState<SimulatorOemId>('vivo-originos');
  const [workflow, setWorkflow] = useState<WorkflowKey>('ai');
  const [cliPlatform, setCliPlatform] = useState<CliPlatformKey>('unix');
  const [issues, setIssues] = useState<Record<IssueKey, boolean>>({
    notifications: true,
    batteryAds: true,
    voice: false,
    playLinks: false,
    localeFonts: false,
    gps: false,
    wirelessAdb: false,
    noCable: false,
  });
  const [mode, setMode] = useState<ModeKey>('focused');
  const [flags, setFlags] = useState<Record<FlagKey, boolean>>({
    fixVoice: false,
    fixPlayLinks: false,
    fixGps: false,
    grantMoreLocale2: false,
    debloatSafe: false,
    oemTweaks: false,
  });
  const [copiedKey, setCopiedKey] = useState<'prompt' | 'cli' | null>(null);

  const spec = OEM_SPECS[selectedOem];
  const copy = oemsCopy[selectedOem];

  const toggleIssue = (key: IssueKey) => {
    setIssues((prev) => {
      const nextValue = !prev[key];
      const next = { ...prev, [key]: nextValue };
      if (key === 'wirelessAdb' && nextValue) next.noCable = false;
      if (key === 'noCable' && nextValue) next.wirelessAdb = false;
      return next;
    });
  };

  const toggleFlag = (key: FlagKey) => {
    setFlags((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const selectedIssueTextList = ISSUE_ORDER.filter(
    (k) => k !== 'noCable' && k !== 'wirelessAdb' && issues[k]
  ).map((k) => simulator.issues[k]);
  const issuesSummary =
    selectedIssueTextList.length > 0
      ? selectedIssueTextList.join('; ')
      : simulator.issues.notifications;

  const generatedAiPrompt = [
    simulator.aiPromptTemplate
      .replace('{brand}', spec.brandLabel)
      .replace('{os}', spec.osLabel)
      .replace('{issues}', issuesSummary),
    issues.wirelessAdb ? simulator.aiPromptWirelessNote : '',
    issues.noCable ? simulator.aiPromptNoCableNote : '',
  ]
    .filter(Boolean)
    .join(' ');

  const activeFlags = (Object.keys(FLAG_CLI) as FlagKey[])
    .filter((key) => {
      if (!flags[key]) return false;
      if (key === 'oemTweaks' && !spec.hasDeclarativeOemTweaks) return false;
      if (key === 'debloatSafe' && spec.safeDebloatCandidates.length === 0) return false;
      return true;
    })
    .map((key) => FLAG_CLI[key]);

  const flagStr = activeFlags.length > 0 ? ` ${activeFlags.join(' ')}` : '';
  const py = cliPlatform === 'windows' ? 'python' : 'python3';
  const applyCmd =
    cliPlatform === 'windows' ? 'python backup\\run_plan.py apply' : 'backup/apply_optimization.sh';
  const rollbackCmd =
    cliPlatform === 'windows' ? 'python backup\\run_plan.py rollback' : 'backup/rollback.sh';

  const generatedCommands = [
    `# 0. Optional Wireless Debugging (Android 11+, trusted Wi-Fi; skip if using USB)`,
    `# adb pair <ip>:<pair-port> <pairing-code> && adb connect <ip>:<port>`,
    '',
    `# 1. Read-only probe (${spec.osFamilyId})`,
    `${py} scripts/probe.py --out work/probe.json --redact-serial`,
    '',
    `# 2. Dry-run plan + private session`,
    `${py} scripts/generate_plan.py --probe work/probe.json --mode ${mode}${flagStr} --out-dir backup/`,
    '',
    `# 3. Apply with live Read-Back verification (exit code 3 on mismatch)`,
    '# ' + applyCmd,
    '',
    `# 4. Restore recorded settings if needed`,
    '# ' + rollbackCmd,
  ].join('\n');

  const copyContent = async (kind: 'prompt' | 'cli', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(kind);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === kind ? null : current));
      }, 2200);
    } catch {
      setCopiedKey(null);
    }
  };

  const statusClass =
    spec.status === 'verified'
      ? 'status-verified'
      : spec.status === 'beta'
      ? 'status-beta'
      : spec.status === 'fallback'
      ? 'status-fallback'
      : 'status-unsupported';

  return (
    <div className="surface-panel min-w-0 overflow-hidden p-4 sm:p-7">
      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Brand Picker + Workflow + Issue/Flag Controls */}
        <div className="min-w-0 space-y-5 lg:col-span-5">
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--ink-3)' }}
            >
              {simulator.selectOemLabel}
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {SIMULATOR_OEM_ORDER.map((id) => {
                const item = OEM_SPECS[id];
                const active = id === selectedOem;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedOem(id)}
                    aria-pressed={active}
                    className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] border px-3.5 py-2 text-start"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--paper)',
                      borderColor: active ? 'var(--accent)' : 'var(--line)',
                      transition:
                        'background-color var(--dur-state) var(--ease-out), border-color var(--dur-state) var(--ease-out)',
                    }}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                        {item.brandLabel}
                      </p>
                      <p className="truncate text-xs" style={{ color: 'var(--ink-2)' }}>
                        {item.osLabel}
                      </p>
                    </div>
                    <span
                      className={`status-pill shrink-0 ${
                        item.status === 'verified'
                          ? 'status-verified'
                          : item.status === 'beta'
                          ? 'status-beta'
                          : item.status === 'fallback'
                          ? 'status-fallback'
                          : 'status-unsupported'
                      }`}
                    >
                      {statusLabels[item.status]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {spec.status !== 'unsupported' && (
            <>
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--ink-3)' }}
                >
                  {simulator.workflowLabel}
                </p>
                <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  {(
                    [
                      ['ai', simulator.workflowAi],
                      ['nopc', simulator.workflowNoPc],
                      ['cli', simulator.workflowCli],
                    ] as Array<[WorkflowKey, string]>
                  ).map(([key, label]) => {
                    const active = workflow === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setWorkflow(key)}
                        aria-pressed={active}
                        className="min-h-[44px] cursor-pointer rounded-[6px] border px-2.5 py-1.5 text-xs font-medium"
                        style={{
                          backgroundColor: active ? 'var(--accent)' : 'var(--paper)',
                          borderColor: active ? 'var(--accent)' : 'var(--line)',
                          color: active ? 'var(--accent-ink)' : 'var(--ink-2)',
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {workflow === 'ai' && (
                <div>
                  <p
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--ink-3)' }}
                  >
                    {simulator.issuesLabel}
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-1.5">
                    {ISSUE_ORDER.map((iKey) => {
                      const checked = issues[iKey];
                      return (
                        <button
                          key={iKey}
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          onClick={() => toggleIssue(iKey)}
                          className="flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-[6px] border px-3 py-2 text-start text-xs"
                          style={{
                            borderColor: checked ? 'var(--accent)' : 'var(--line)',
                            backgroundColor: checked ? 'var(--accent-soft)' : 'var(--paper)',
                            color: 'var(--ink)',
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border"
                            style={{
                              borderColor: checked ? 'var(--accent)' : 'var(--line-strong)',
                              backgroundColor: checked ? 'var(--accent)' : 'var(--surface)',
                              color: 'var(--accent-ink)',
                            }}
                          >
                            {checked && <Check className="h-3 w-3" strokeWidth={2.5} />}
                          </span>
                          <span className="min-w-0 break-words leading-snug">
                            {simulator.issues[iKey]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {workflow === 'cli' && (
                <>
                  <div
                    className="inline-flex w-full rounded-[6px] border p-0.5"
                    style={{ borderColor: 'var(--line)', backgroundColor: 'var(--paper-2)' }}
                  >
                    <button
                      type="button"
                      onClick={() => setCliPlatform('unix')}
                      className="min-h-[44px] flex-1 cursor-pointer rounded-[5px] px-3 text-xs font-medium"
                      style={{
                        backgroundColor: cliPlatform === 'unix' ? 'var(--surface)' : 'transparent',
                        color: cliPlatform === 'unix' ? 'var(--ink)' : 'var(--ink-2)',
                      }}
                    >
                      {simulator.cliPlatformUnix}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCliPlatform('windows')}
                      className="min-h-[44px] flex-1 cursor-pointer rounded-[5px] px-3 text-xs font-medium"
                      style={{
                        backgroundColor:
                          cliPlatform === 'windows' ? 'var(--surface)' : 'transparent',
                        color: cliPlatform === 'windows' ? 'var(--ink)' : 'var(--ink-2)',
                      }}
                    >
                      {simulator.cliPlatformWindows}
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="sim-mode-select"
                      className="block text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--ink-3)' }}
                    >
                      {simulator.modeLabel}
                    </label>
                    <select
                      id="sim-mode-select"
                      value={mode}
                      onChange={(e) => setMode(e.target.value as ModeKey)}
                      className="mt-2 min-h-[44px] w-full rounded-[6px] border px-3 text-sm"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--line-strong)',
                        color: 'var(--ink)',
                      }}
                    >
                      {(Object.keys(simulator.modes) as ModeKey[]).map((m) => (
                        <option key={m} value={m}>
                          {simulator.modes[m]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <p
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--ink-3)' }}
                    >
                      {simulator.flagsLabel}
                    </p>
                    <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
                      {(Object.keys(FLAG_CLI) as FlagKey[]).map((fKey) => {
                        const unavailable =
                          (fKey === 'oemTweaks' && !spec.hasDeclarativeOemTweaks) ||
                          (fKey === 'debloatSafe' && spec.safeDebloatCandidates.length === 0);
                        const checked = !unavailable && flags[fKey];
                        return (
                          <button
                            key={fKey}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            disabled={unavailable}
                            onClick={() => toggleFlag(fKey)}
                            className="flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-[6px] border px-3 py-2 text-start text-xs disabled:cursor-not-allowed"
                            style={{
                              borderColor: checked ? 'var(--accent)' : 'var(--line)',
                              backgroundColor: unavailable
                                ? 'var(--paper-2)'
                                : checked
                                ? 'var(--accent-soft)'
                                : 'var(--paper)',
                              color: unavailable ? 'var(--ink-3)' : 'var(--ink)',
                              opacity: unavailable ? 0.65 : 1,
                            }}
                          >
                            <span
                              aria-hidden="true"
                              className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border"
                              style={{
                                borderColor: checked ? 'var(--accent)' : 'var(--line-strong)',
                                backgroundColor: checked ? 'var(--accent)' : 'var(--surface)',
                                color: 'var(--accent-ink)',
                              }}
                            >
                              {checked && <Check className="h-3 w-3" strokeWidth={2.5} />}
                            </span>
                            <span className="min-w-0 break-words font-mono-tech">
                              {simulator.flagLabels[fKey]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* RIGHT COLUMN: Honest OEM Diagnostics + Live Output (AI Prompt / No-PC / Developer CLI) */}
        <div className="min-w-0 space-y-5 lg:col-span-7">
          <div
            className="rounded-[8px] border p-4 sm:p-5"
            style={{
              backgroundColor:
                spec.status === 'unsupported' ? 'var(--danger-soft)' : 'var(--paper)',
              borderColor:
                spec.status === 'unsupported' ? 'var(--danger-border)' : 'var(--line)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-semibold" style={{ color: 'var(--ink)' }}>
                  {spec.brandLabel}
                </h3>
                <p className="text-xs font-medium" style={{ color: 'var(--ink-2)' }}>
                  {spec.osLabel}
                </p>
              </div>
              <span className={`status-pill ${statusClass}`}>{statusLabels[spec.status]}</span>
            </div>

            <p className="mt-3 text-sm" style={{ color: 'var(--ink-2)' }}>
              {copy.summary}
            </p>

            <div
              className="mt-4 grid gap-3 border-t pt-4 sm:grid-cols-2"
              style={{ borderColor: 'var(--line)' }}
            >
              <div>
                <p className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                  {simulator.adbPrereqHeading}
                </p>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  {copy.adbPrereq}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                  {simulator.clonedAppHeading}:{' '}
                  <span className="font-mono-tech" style={{ color: 'var(--accent-text)' }}>
                    {spec.clonedAppFeature}
                  </span>
                </p>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  <strong style={{ color: 'var(--ink)' }}>{simulator.androidAutoHeading}:</strong>{' '}
                  {copy.androidAutoNote}
                </p>
              </div>
            </div>
          </div>

          <div
            className="rounded-[8px] border p-4"
            style={{
              backgroundColor:
                spec.status === 'unsupported' || spec.androidAutoSystemStub === 'missing'
                  ? 'var(--danger-soft)'
                  : 'var(--warn-soft)',
              borderColor:
                spec.status === 'unsupported' || spec.androidAutoSystemStub === 'missing'
                  ? 'var(--danger-border)'
                  : 'var(--warn-border)',
            }}
          >
            <div
              className="flex items-center gap-2 text-xs font-semibold"
              style={{ color: 'var(--ink)' }}
            >
              <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{simulator.hardLimitsHeading}</span>
            </div>
            <ul
              className="mt-2 list-disc space-y-1.5 ps-5 text-xs leading-relaxed"
              style={{ color: 'var(--ink-2)' }}
            >
              {copy.hardLimits.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          </div>

          {spec.status === 'unsupported' ? (
            <div
              className="rounded-[8px] border p-5"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--danger-border)',
              }}
            >
              <div
                className="flex items-center gap-2 text-sm font-semibold"
                style={{ color: 'var(--danger-text)' }}
              >
                <ShieldAlert className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{simulator.unsupportedHeading}</span>
              </div>
              <pre className="code-block mt-3 p-4" dir="ltr">
                <code>{`# probe.py detection output:\n"os_family": "huawei_harmonyos_next"\n# Action: HARD STOP (zero ADB commands generated)`}</code>
              </pre>
            </div>
          ) : workflow === 'ai' ? (
            <div
              className="rounded-[8px] border p-5"
              style={{
                borderColor: 'var(--accent)',
                backgroundColor: 'var(--surface)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--accent-text)' }}
                >
                  <MessageSquareText className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{simulator.aiPromptHeading}</span>
                </div>
              </div>

              <div
                className="mt-3 rounded-[6px] border p-4 text-sm leading-relaxed"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--line-strong)',
                  color: 'var(--ink)',
                }}
              >
                {generatedAiPrompt}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => void copyContent('prompt', generatedAiPrompt)}
                  className="btn-primary !min-h-[44px]"
                >
                  {copiedKey === 'prompt' ? (
                    <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <span>
                    {copiedKey === 'prompt' ? simulator.copiedPrompt : simulator.copyPrompt}
                  </span>
                </button>
              </div>
            </div>
          ) : workflow === 'nopc' ? (
            <div
              className="rounded-[8px] border p-5"
              style={{ borderColor: 'var(--line)', backgroundColor: 'var(--surface)' }}
            >
              <div
                className="flex items-center gap-2 text-sm font-semibold"
                style={{ color: 'var(--ink)' }}
              >
                <Smartphone className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{simulator.noPcHeading}</span>
              </div>
              <ol
                className="mt-3 list-decimal space-y-2 ps-5 text-sm leading-relaxed"
                style={{ color: 'var(--ink-2)' }}
              >
                {copy.uiChecklist.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--ink-3)' }}
                >
                  {simulator.commandsHeading}
                </p>
                <button
                  type="button"
                  onClick={() => void copyContent('cli', generatedCommands)}
                  className="btn-secondary !min-h-[44px] !px-3 !text-xs"
                >
                  {copiedKey === 'cli' ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <span>
                    {copiedKey === 'cli' ? simulator.copiedCommand : simulator.copyCommand}
                  </span>
                </button>
              </div>
              <pre className="code-block mt-2 p-4" dir="ltr">
                <code>{generatedCommands}</code>
              </pre>
            </div>
          )}

          {spec.redZonePackages.length > 0 && (
            <div
              className="rounded-[8px] border p-4"
              style={{ borderColor: 'var(--line)', backgroundColor: 'var(--paper-2)' }}
            >
              <div
                className="flex items-center gap-2 text-xs font-semibold"
                style={{ color: 'var(--ink)' }}
              >
                <ShieldCheck
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  style={{ color: 'var(--accent-text)' }}
                  aria-hidden="true"
                />
                <span>{simulator.redZoneHeading}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5" dir="ltr">
                {spec.redZonePackages.map((pkg) => (
                  <code
                    key={pkg}
                    className="rounded-[4px] border px-2 py-0.5 text-[11px]"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--line)',
                      color: 'var(--ink-2)',
                    }}
                  >
                    {pkg}
                  </code>
                ))}
              </div>
            </div>
          )}

          {spec.slug && (
            <div className="flex justify-end">
              <Link href={oemPath(locale, spec.slug)} className="btn-secondary !text-sm">
                <span>{simulator.openFullGuide}</span>
                <ArrowRight
                  className="h-4 w-4 rtl:rotate-180"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </div>
          )}
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {copiedKey === 'prompt'
          ? simulator.copiedPrompt
          : copiedKey === 'cli'
          ? simulator.copiedCommand
          : ''}
      </p>
    </div>
  );
}
