'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  MessageSquare,
  Smartphone,
  Star,
  Terminal,
  Usb,
} from 'lucide-react';
import {
  ADB_PREREQ_COMMANDS,
  AGENT_INSTALL_TARGETS,
  AI_INSTALL_PROMPT,
  NPX_INSTALL_COMMAND,
  buildInstallSnippet,
} from '@/data/installers';
import type { LocaleDictionary } from '@/i18n/types';
import { REPO_URL } from '@/lib/site';

interface InstallTabsProps {
  labels: LocaleDictionary['installSection'];
  quickInstall: LocaleDictionary['quickInstall'];
}

export function InstallTabs({ labels, quickInstall }: InstallTabsProps) {
  const [selectedId, setSelectedId] = useState(AGENT_INSTALL_TARGETS[0].id);
  const [platform, setPlatform] = useState<'unix' | 'windows'>('unix');
  const [copiedTarget, setCopiedTarget] = useState<'option1' | 'option2' | 'option3' | null>(null);
  const [lastCopied, setLastCopied] = useState<'option1' | 'option2' | 'option3' | null>(null);

  const activeTarget =
    AGENT_INSTALL_TARGETS.find((t) => t.id === selectedId) ?? AGENT_INSTALL_TARGETS[0];
  const snippet = buildInstallSnippet(activeTarget, platform);

  const copyText = async (key: 'option1' | 'option2' | 'option3', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(key);
      setLastCopied(key);
      window.setTimeout(() => {
        setCopiedTarget((current) => (current === key ? null : current));
      }, 2200);
    } catch {
      setCopiedTarget(null);
    }
  };

  return (
    <div className="min-w-0 space-y-5">
      {/* TIER 1 & TIER 2: Easiest Paste-to-AI + One-Line npx */}
      <div className="grid min-w-0 gap-5 lg:grid-cols-12">
        {/* Option 1: Easiest (No Terminal) */}
        <div
          className="surface-panel flex min-w-0 flex-col justify-between p-5 sm:p-6 lg:col-span-7"
          style={{
            borderColor: 'var(--accent)',
            backgroundColor: 'var(--surface)',
          }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="status-pill status-verified">{labels.option1Badge}</span>
              <MessageSquare
                className="h-4 w-4 shrink-0"
                strokeWidth={1.75}
                style={{ color: 'var(--accent-text)' }}
                aria-hidden="true"
              />
            </div>

            <h3 className="mt-3 text-xl font-semibold" style={{ color: 'var(--ink)' }}>
              {labels.option1Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
              {labels.option1Desc}
            </p>

            <div
              className="mt-4 rounded-[6px] border p-4 text-sm leading-relaxed"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--line-strong)',
                color: 'var(--ink)',
              }}
              dir="ltr"
            >
              <code className="block whitespace-pre-wrap break-words font-mono-tech text-[0.8125rem] leading-relaxed">
                {AI_INSTALL_PROMPT}
              </code>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void copyText('option1', AI_INSTALL_PROMPT)}
              className="btn-primary !min-h-[44px]"
            >
              {copiedTarget === 'option1' ? (
                <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>
                {copiedTarget === 'option1' ? labels.option1Copied : labels.option1Button}
              </span>
            </button>
            {lastCopied === 'option1' && (
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium underline underline-offset-4"
                style={{ color: 'var(--accent-text)' }}
              >
                <Star className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {quickInstall.postCopyNudge} {quickInstall.postCopyStarLink}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Option 2: One Command (npx skills add) */}
        <div className="surface-panel flex min-w-0 flex-col justify-between p-5 sm:p-6 lg:col-span-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="status-pill"
                style={{
                  backgroundColor: 'var(--paper-2)',
                  borderColor: 'var(--line-strong)',
                  color: 'var(--ink-2)',
                }}
              >
                {labels.option2Badge}
              </span>
              <Terminal
                className="h-4 w-4 shrink-0"
                strokeWidth={1.75}
                style={{ color: 'var(--ink-3)' }}
                aria-hidden="true"
              />
            </div>

            <h3 className="mt-3 text-xl font-semibold" style={{ color: 'var(--ink)' }}>
              {labels.option2Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
              {labels.option2Desc}
            </p>

            <pre className="code-block mt-4 p-4" dir="ltr">
              <code>{NPX_INSTALL_COMMAND}</code>
            </pre>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void copyText('option2', NPX_INSTALL_COMMAND)}
              className="btn-secondary !min-h-[44px] w-full justify-center sm:w-auto"
            >
              {copiedTarget === 'option2' ? (
                <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>
                {copiedTarget === 'option2' ? labels.option2Copied : labels.option2Button}
              </span>
            </button>
            {lastCopied === 'option2' && (
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium underline underline-offset-4"
                style={{ color: 'var(--accent-text)' }}
              >
                <Star className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {quickInstall.postCopyNudge} {quickInstall.postCopyStarLink}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* AUTO-ADB & ON-DEVICE REASSURANCE STRIP */}
      <div className="grid min-w-0 gap-4 md:grid-cols-2">
        <div
          className="flex min-w-0 gap-3 rounded-[8px] border p-4 sm:p-5"
          style={{ borderColor: 'var(--line)', backgroundColor: 'var(--paper)' }}
        >
          <Usb
            className="mt-0.5 h-5 w-5 shrink-0"
            strokeWidth={1.75}
            style={{ color: 'var(--accent-text)' }}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              {labels.prereqHeading}
            </p>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
              {labels.autoAdbNote}
            </p>
          </div>
        </div>

        <div
          className="flex min-w-0 gap-3 rounded-[8px] border p-4 sm:p-5"
          style={{ borderColor: 'var(--line)', backgroundColor: 'var(--paper)' }}
        >
          <Smartphone
            className="mt-0.5 h-5 w-5 shrink-0"
            strokeWidth={1.75}
            style={{ color: 'var(--accent-text)' }}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
              {labels.onDeviceNote}
            </p>
          </div>
        </div>
      </div>

      {/* OPTION 3: COLLAPSIBLE MANUAL CLONE, ZIP RENAME WARNING & DEVELOPER PREREQS */}
      <details
        className="surface-panel group min-w-0 overflow-hidden"
        style={{ backgroundColor: 'var(--surface)' }}
      >
        <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-5 py-3.5 text-sm font-semibold">
          <span style={{ color: 'var(--ink)' }}>{labels.option3Toggle}</span>
          <ChevronDown
            className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
            strokeWidth={1.75}
            style={{ color: 'var(--ink-2)' }}
            aria-hidden="true"
          />
        </summary>

        <div className="min-w-0 border-t p-5 sm:p-6" style={{ borderColor: 'var(--line)' }}>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
            {labels.option3Desc}
          </p>

          <div
            className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b pb-4"
            style={{ borderColor: 'var(--line)' }}
          >
            <div role="tablist" aria-label="AI coding agents" className="flex flex-wrap gap-1.5">
              {AGENT_INSTALL_TARGETS.map((target) => {
                const active = target.id === activeTarget.id;
                return (
                  <button
                    key={target.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedId(target.id)}
                    className="min-h-[44px] cursor-pointer rounded-[6px] border px-3 text-xs font-medium"
                    style={{
                      backgroundColor: active ? 'var(--accent)' : 'var(--paper)',
                      borderColor: active ? 'var(--accent)' : 'var(--line)',
                      color: active ? 'var(--accent-ink)' : 'var(--ink-2)',
                    }}
                  >
                    {target.name}
                  </button>
                );
              })}
            </div>

            <div
              className="inline-flex rounded-[6px] border p-0.5"
              style={{ borderColor: 'var(--line)', backgroundColor: 'var(--paper-2)' }}
            >
              <button
                type="button"
                onClick={() => setPlatform('unix')}
                className="min-h-[44px] cursor-pointer rounded-[5px] px-3 text-xs font-medium"
                style={{
                  backgroundColor: platform === 'unix' ? 'var(--surface)' : 'transparent',
                  color: platform === 'unix' ? 'var(--ink)' : 'var(--ink-2)',
                }}
              >
                {labels.unixTab}
              </button>
              <button
                type="button"
                onClick={() => setPlatform('windows')}
                className="min-h-[44px] cursor-pointer rounded-[5px] px-3 text-xs font-medium"
                style={{
                  backgroundColor: platform === 'windows' ? 'var(--surface)' : 'transparent',
                  color: platform === 'windows' ? 'var(--ink)' : 'var(--ink-2)',
                }}
              >
                {labels.windowsTab}
              </button>
            </div>
          </div>

          <div className="mt-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="flex min-w-0 items-center gap-2 text-xs font-medium"
                style={{ color: 'var(--ink-2)' }}
              >
                <Terminal className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="break-all font-mono-tech" dir="ltr">
                  {platform === 'unix' ? activeTarget.unixPath : activeTarget.windowsPath}
                </span>
              </div>

              <button
                type="button"
                onClick={() => void copyText('option3', snippet)}
                className="btn-secondary !min-h-[44px] !px-3 !text-xs"
              >
                {copiedTarget === 'option3' ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>
                  {copiedTarget === 'option3' ? labels.copiedSnippet : labels.copySnippet}
                </span>
              </button>
            </div>

            {lastCopied === 'option3' && (
              <div className="mt-2">
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium underline underline-offset-4"
                  style={{ color: 'var(--accent-text)' }}
                >
                  <Star className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    {quickInstall.postCopyNudge} {quickInstall.postCopyStarLink}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
                </a>
              </div>
            )}

            <pre className="code-block mt-3 p-4" dir="ltr">
              <code>{snippet}</code>
            </pre>
          </div>

          {/* GitHub ZIP Rename Warning */}
          <div
            className="mt-5 rounded-[8px] border p-4"
            style={{
              backgroundColor: 'var(--warn-soft)',
              borderColor: 'var(--warn-border)',
            }}
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                strokeWidth={1.75}
                style={{ color: 'var(--ink)' }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                  {labels.zipWarningTitle}
                </p>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  {labels.zipWarningBody}
                </p>
              </div>
            </div>
          </div>

          {/* Manual ADB commands */}
          <div className="mt-5 grid min-w-0 gap-2 sm:grid-cols-3" dir="ltr">
            <div
              className="rounded-[6px] border p-3"
              style={{ borderColor: 'var(--line)', backgroundColor: 'var(--paper)' }}
            >
              <p className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                macOS (ADB)
              </p>
              <code className="mt-1 block break-all text-xs" style={{ color: 'var(--ink-2)' }}>
                {ADB_PREREQ_COMMANDS.macos}
              </code>
            </div>
            <div
              className="rounded-[6px] border p-3"
              style={{ borderColor: 'var(--line)', backgroundColor: 'var(--paper)' }}
            >
              <p className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                Windows (ADB)
              </p>
              <code className="mt-1 block break-all text-xs" style={{ color: 'var(--ink-2)' }}>
                {ADB_PREREQ_COMMANDS.windows}
              </code>
            </div>
            <div
              className="rounded-[6px] border p-3"
              style={{ borderColor: 'var(--line)', backgroundColor: 'var(--paper)' }}
            >
              <p className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                Ubuntu / Debian (ADB)
              </p>
              <code className="mt-1 block break-all text-xs" style={{ color: 'var(--ink-2)' }}>
                {ADB_PREREQ_COMMANDS.linux}
              </code>
            </div>
          </div>
        </div>
      </details>

      <p className="sr-only" role="status" aria-live="polite">
        {copiedTarget === 'option1'
          ? labels.option1Copied
          : copiedTarget === 'option2'
          ? labels.option2Copied
          : copiedTarget === 'option3'
          ? labels.copiedSnippet
          : ''}
      </p>
    </div>
  );
}
