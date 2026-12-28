'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  MessageSquare,
  Star,
  Terminal,
  X,
} from 'lucide-react';
import { AI_INSTALL_PROMPT, NPX_INSTALL_COMMAND } from '@/data/installers';
import type { LocaleDictionary } from '@/i18n/types';
import { REPO_URL } from '@/lib/site';

interface HeroInstallCtaProps {
  label: string;
  quickInstall: LocaleDictionary['quickInstall'];
}

type InstallMode = 'ai' | 'npx';
type CopyState = 'idle' | 'copied' | 'failed';

export function HeroInstallCta({ label, quickInstall }: HeroInstallCtaProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<InstallMode>('ai');
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [mounted, setMounted] = useState(false);

  const triggerRef = useRef<HTMLAnchorElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const primaryActionRef = useRef<HTMLAnchorElement>(null);
  const skipRestoreFocusRef = useRef(false);

  const titleId = useId();
  const descId = useId();

  const activeText = mode === 'ai' ? AI_INSTALL_PROMPT : NPX_INSTALL_COMMAND;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus primary GitHub action or dialog after paint for keyboard accessibility
    const frame = window.requestAnimationFrame(() => {
      primaryActionRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (skipRestoreFocusRef.current) {
        skipRestoreFocusRef.current = false;
      } else {
        triggerRef.current?.focus();
      }
    };
  }, [open]);

  const copyCommand = async (text: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      setCopyState('failed');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  const handleOpen = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    setMode('ai');
    setOpen(true);
    void copyCommand(AI_INSTALL_PROMPT);
  };

  const handleModeChange = (nextMode: InstallMode) => {
    setMode(nextMode);
    const text = nextMode === 'ai' ? AI_INSTALL_PROMPT : NPX_INSTALL_COMMAND;
    void copyCommand(text);
  };

  const handleCopyAgain = async () => {
    await copyCommand(activeText);
  };

  const handleJumpToFullGuide = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    skipRestoreFocusRef.current = true;
    setOpen(false);
    window.requestAnimationFrame(() => {
      document.getElementById('install')?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  return (
    <>
      <a
        ref={triggerRef}
        href="#install"
        onClick={handleOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="btn-primary"
      >
        <span>{label}</span>
        <ArrowRight
          className="h-4 w-4 rtl:rotate-180"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </a>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              backgroundColor: 'oklch(18.5% 0.015 248 / 0.44)',
              backdropFilter: 'blur(2px)',
            }}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) {
                setOpen(false);
              }
            }}
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={descId}
              className="w-full max-w-[540px] overflow-hidden rounded-[8px] border"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line-strong)',
                boxShadow: 'var(--shadow-popover)',
              }}
            >
              {/* Header */}
              <div
                className="flex items-start justify-between gap-4 border-b px-5 py-4 sm:px-6"
                style={{
                  backgroundColor: 'var(--paper-2)',
                  borderColor: 'var(--line)',
                }}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`status-pill ${
                        copyState === 'copied' ? 'status-verified' : 'status-fallback'
                      }`}
                    >
                      {copyState === 'copied' && (
                        <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                      )}
                      <span>
                        {copyState === 'copied'
                          ? quickInstall.copiedBadge
                          : quickInstall.readyBadge}
                      </span>
                    </span>
                  </div>
                  <h2
                    id={titleId}
                    className="mt-2 text-lg font-semibold leading-snug sm:text-xl"
                    style={{ color: 'var(--ink)' }}
                  >
                    {quickInstall.dialogTitle}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={quickInstall.closeLabel}
                  className="btn-ghost -me-2 -mt-1 !h-11 !w-11 shrink-0 !px-0"
                >
                  <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>

              {/* Body */}
              <div className="space-y-4 px-5 py-5 sm:px-6">
                <p
                  id={descId}
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--ink-2)' }}
                >
                  {quickInstall.subtitle}
                </p>

                {/* Mode switcher */}
                <div
                  role="tablist"
                  aria-label={quickInstall.dialogTitle}
                  className="inline-flex w-full rounded-[6px] border p-0.5 sm:w-auto"
                  style={{
                    borderColor: 'var(--line)',
                    backgroundColor: 'var(--paper-2)',
                  }}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'ai'}
                    onClick={() => handleModeChange('ai')}
                    className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[5px] px-3.5 py-2 text-center text-xs font-medium leading-tight sm:flex-initial"
                    style={{
                      backgroundColor: mode === 'ai' ? 'var(--surface)' : 'transparent',
                      color: mode === 'ai' ? 'var(--ink)' : 'var(--ink-2)',
                      boxShadow:
                        mode === 'ai' ? '0 1px 2px oklch(22% 0.02 248 / 0.08)' : 'none',
                    }}
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{quickInstall.tabAi}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'npx'}
                    onClick={() => handleModeChange('npx')}
                    className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[5px] px-3.5 py-2 text-center text-xs font-medium leading-tight sm:flex-initial"
                    style={{
                      backgroundColor: mode === 'npx' ? 'var(--surface)' : 'transparent',
                      color: mode === 'npx' ? 'var(--ink)' : 'var(--ink-2)',
                      boxShadow:
                        mode === 'npx' ? '0 1px 2px oklch(22% 0.02 248 / 0.08)' : 'none',
                    }}
                  >
                    <Terminal className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{quickInstall.tabNpx}</span>
                  </button>
                </div>

                {/* Command preview */}
                {copyState === 'failed' ? (
                  <div>
                    <textarea
                      readOnly
                      value={activeText}
                      rows={mode === 'ai' ? 3 : 2}
                      onFocus={(e) => e.currentTarget.select()}
                      aria-label={quickInstall.tabAi}
                      className="w-full rounded-[6px] border p-3 font-mono-tech text-xs leading-relaxed"
                      style={{
                        backgroundColor: 'var(--paper)',
                        borderColor: 'var(--line-strong)',
                        color: 'var(--ink)',
                      }}
                      dir="ltr"
                    />
                    <p
                      className="mt-2 text-xs font-medium"
                      style={{ color: 'var(--warn-text)' }}
                    >
                      {quickInstall.copyFailed}
                    </p>
                  </div>
                ) : mode === 'ai' ? (
                  <div
                    className="rounded-[6px] border p-3.5"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-border)',
                      color: 'var(--ink)',
                    }}
                    dir="ltr"
                  >
                    <code className="block whitespace-pre-wrap break-words font-mono-tech text-[0.8125rem] leading-relaxed">
                      {AI_INSTALL_PROMPT}
                    </code>
                  </div>
                ) : (
                  <pre className="code-block p-3.5" dir="ltr">
                    <code>{NPX_INSTALL_COMMAND}</code>
                  </pre>
                )}

                {/* GitHub Star Priority Card */}
                <div
                  className="rounded-[8px] border p-4"
                  style={{
                    backgroundColor: 'var(--paper)',
                    borderColor: 'var(--line)',
                  }}
                >
                  <p
                    className="text-xs leading-relaxed sm:text-[0.8125rem]"
                    style={{ color: 'var(--ink-2)' }}
                  >
                    {quickInstall.githubNote}
                  </p>

                  <a
                    ref={primaryActionRef}
                    href={REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary mt-3 w-full"
                  >
                    <Star className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{quickInstall.openGithubCta}</span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 rtl:-scale-x-100"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </a>
                </div>

                {/* Quiet secondary controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleCopyAgain()}
                    className="btn-secondary !min-h-[44px] !px-3.5 !text-xs"
                  >
                    {copyState === 'copied' ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={2}
                        style={{ color: 'var(--accent-text)' }}
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    <span>
                      {copyState === 'copied'
                        ? quickInstall.copiedConfirm
                        : quickInstall.copyAgain}
                    </span>
                  </button>

                  <a
                    href="#install"
                    onClick={handleJumpToFullGuide}
                    className="btn-ghost !min-h-[44px] !px-3 !text-xs"
                  >
                    <span>{quickInstall.viewFullGuide}</span>
                    <ArrowDown className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </div>

                <p className="sr-only" role="status" aria-live="polite">
                  {copyState === 'copied'
                    ? quickInstall.copiedBadge
                    : copyState === 'failed'
                    ? quickInstall.copyFailed
                    : ''}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
