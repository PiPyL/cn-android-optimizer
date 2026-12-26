'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Link2,
  Monitor,
  Share2,
} from 'lucide-react';
import { AI_INSTALL_PROMPT } from '@/data/installers';
import type { LocaleDictionary } from '@/i18n/types';
import { REPO_URL } from '@/lib/site';

interface PageActionsProps {
  title: string;
  canonicalUrl: string;
  markdownUrl: string;
  markdownPath: string;
  labels: LocaleDictionary['pageActions'];
  includeGuideContext?: boolean;
}

const buildDesktopPrompt = (mdUrl: string, includeGuideContext: boolean) =>
  includeGuideContext
    ? `Install the cn-android-optimizer skill from ${REPO_URL} for my AI agent, read ${mdUrl} for context, and let me know when you're ready to help with my phone.`
    : AI_INSTALL_PROMPT;

export function PageActions({
  title,
  canonicalUrl,
  markdownUrl,
  markdownPath,
  labels,
  includeGuideContext = false,
}: PageActionsProps) {
  const [status, setStatus] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [fallbackText, setFallbackText] = useState('');
  const [aiOpen, setAiOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const menuListRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const flashTimerRef = useRef<number | null>(null);
  const noteId = useId();

  const desktopPrompt = buildDesktopPrompt(markdownUrl, includeGuideContext);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!aiOpen) return;
      if (e.key === 'Escape') {
        setAiOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        const items = Array.from(
          menuListRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
        );
        if (items.length === 0) return;
        e.preventDefault();
        const activeIdx = items.indexOf(document.activeElement as HTMLElement);
        let nextIdx = 0;
        if (e.key === 'ArrowDown') {
          nextIdx = activeIdx < 0 ? 0 : (activeIdx + 1) % items.length;
        } else if (e.key === 'ArrowUp') {
          nextIdx = activeIdx < 0 ? items.length - 1 : (activeIdx - 1 + items.length) % items.length;
        } else if (e.key === 'End') {
          nextIdx = items.length - 1;
        }
        items[nextIdx]?.focus();
      }
    };
    const onOutside = (e: PointerEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setAiOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onOutside);
    };
  }, [aiOpen]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const flash = (key: string, message: string) => {
    setCopiedKey(key);
    setStatus(message);
    setFallbackText('');
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
      flashTimerRef.current = null;
    }, 2400);
  };

  const copyPlainText = async (value: string, key: string, message: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      setCopiedKey(null);
      setFallbackText(value);
      setStatus(labels.copyFailed);
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      flash(key, message);
    } catch {
      setCopiedKey(null);
      setFallbackText(value);
      setStatus(labels.copyFailed);
    }
  };

  const copyMarkdown = () => {
    // Start clipboard write synchronously inside click handler for Safari compatibility
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      'write' in navigator.clipboard &&
      typeof ClipboardItem !== 'undefined'
    ) {
      const blobPromise = fetch(markdownPath)
        .then((res) => {
          if (!res.ok) throw new Error(String(res.status));
          return res.text();
        })
        .then((text) => new Blob([text], { type: 'text/plain' }));

      navigator.clipboard
        .write([new ClipboardItem({ 'text/plain': blobPromise })])
        .then(() => flash('md', labels.copiedMarkdown))
        .catch(async () => {
          try {
            const res = await fetch(markdownPath);
            if (!res.ok) throw new Error(String(res.status));
            const text = await res.text();
            await copyPlainText(text, 'md', labels.copiedMarkdown);
          } catch {
            setCopiedKey(null);
            setFallbackText(markdownUrl);
            setStatus(labels.copyFailed);
          }
        });
      return;
    }

    fetch(markdownPath)
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.text();
      })
      .then((text) => copyPlainText(text, 'md', labels.copiedMarkdown))
      .catch(() => {
        setCopiedKey(null);
        setFallbackText(markdownUrl);
        setStatus(labels.copyFailed);
      });
  };

  const handleDesktopLaunch = async () => {
    setAiOpen(false);
    setCopiedKey(null);
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      setFallbackText(desktopPrompt);
      setStatus(labels.copyFailed);
      return;
    }
    try {
      await navigator.clipboard.writeText(desktopPrompt);
      setFallbackText('');
      setStatus(labels.openingDesktopHint);
    } catch {
      setFallbackText(desktopPrompt);
      setStatus(labels.copyFailed);
    }
  };

  const handleCopyAgentPrompt = async () => {
    setAiOpen(false);
    triggerRef.current?.focus();
    await copyPlainText(desktopPrompt, 'agent-prompt', labels.copiedAgentPrompt);
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url: canonicalUrl });
        return;
      } catch (err) {
        if ((err as DOMException)?.name === 'AbortError') return;
      }
    }
    await copyPlainText(canonicalUrl, 'url', labels.copiedUrl);
  };

  const encodedPrompt = encodeURIComponent(desktopPrompt);
  // Strictly desktop URI schemes (never web chat URLs, which cannot install skills or run USB/ADB)
  const desktopApps = [
    {
      id: 'antigravity',
      label: labels.openAntigravity,
      href: `antigravity://open?prompt=${encodedPrompt}`,
    },
    {
      id: 'claude',
      label: labels.openClaudeDesktop,
      href: `claude://code/new?q=${encodedPrompt}`,
    },
    {
      id: 'cursor',
      label: labels.openCursorDesktop,
      href: `cursor://anysphere.cursor-deeplink/prompt?text=${encodedPrompt}`,
    },
    {
      id: 'codex',
      label: labels.openCodexDesktop,
      href: `codex://new?prompt=${encodedPrompt}`,
    },
  ];

  return (
    <div className="mt-6">
      <div
        role="group"
        aria-label={labels.groupLabel}
        className="relative flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          onClick={copyMarkdown}
          className="btn-secondary !min-h-[44px] !px-3.5 !text-xs"
        >
          {copiedKey === 'md' ? (
            <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>{labels.copyMarkdown}</span>
        </button>

        <a
          href={markdownPath}
          className="btn-ghost !min-h-[44px] !border !px-3 !text-xs"
          style={{ borderColor: 'var(--line)' }}
        >
          <FileText className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>{labels.viewMarkdown}</span>
        </a>

        <button
          type="button"
          onClick={() => void copyPlainText(canonicalUrl, 'url', labels.copiedUrl)}
          className="btn-ghost !min-h-[44px] !border !px-3 !text-xs"
          style={{ borderColor: 'var(--line)' }}
        >
          {copiedKey === 'url' ? (
            <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Link2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>{labels.copyUrl}</span>
        </button>

        <div className="lg:relative" ref={menuContainerRef}>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setAiOpen((v) => !v)}
            aria-expanded={aiOpen}
            aria-haspopup="menu"
            aria-describedby={aiOpen ? noteId : undefined}
            className="btn-ghost !min-h-[44px] !border !px-3 !text-xs"
            style={{ borderColor: 'var(--line)' }}
          >
            <Monitor className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{labels.openInAi}</span>
            <ChevronDown
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              aria-hidden="true"
              style={{
                transform: aiOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform var(--dur-state) var(--ease-out)',
              }}
            />
          </button>

          {aiOpen && (
            <div
              className="absolute inset-x-0 top-full z-40 mt-2 w-full overflow-hidden rounded-[8px] border lg:inset-x-auto lg:start-0 lg:w-72 lg:max-w-[calc(100vw-2rem)]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line-strong)',
                boxShadow: 'var(--shadow-popover)',
              }}
            >
              <p
                id={noteId}
                className="border-b px-3 py-2.5 text-[11px] leading-relaxed"
                style={{
                  backgroundColor: 'var(--paper-2)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink-2)',
                }}
              >
                {labels.desktopOnlyNote}
              </p>

              <div ref={menuListRef} role="menu" aria-describedby={noteId} className="p-1.5">
                {desktopApps.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    role="menuitem"
                    onClick={() => void handleDesktopLaunch()}
                    className="flex min-h-[44px] items-center justify-between gap-2 rounded-[6px] px-3 py-2 text-xs font-medium hover:bg-black/5"
                    style={{ color: 'var(--ink)' }}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 rtl:-scale-x-100"
                      strokeWidth={1.75}
                      style={{ color: 'var(--ink-3)' }}
                      aria-hidden="true"
                    />
                  </a>
                ))}

                <div role="separator" className="my-1 border-t" style={{ borderColor: 'var(--line)' }} />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void handleCopyAgentPrompt()}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-3 py-2 text-start text-xs font-medium hover:bg-black/5"
                  style={{ color: 'var(--accent-text)' }}
                >
                  <span>{labels.copyAgentPrompt}</span>
                  {copiedKey === 'agent-prompt' ? (
                    <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => void handleShare()}
          className="btn-ghost !min-h-[44px] !border !px-3 !text-xs"
          style={{ borderColor: 'var(--line)' }}
        >
          <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>{labels.share}</span>
        </button>
      </div>

      <p
        aria-live="polite"
        className="mt-2 min-h-[1.25rem] text-xs font-medium"
        style={{ color: 'var(--accent-text)' }}
      >
        {status}
      </p>

      {fallbackText && (
        <textarea
          readOnly
          value={fallbackText}
          aria-label={labels.manualCopyLabel}
          rows={3}
          onFocus={(e) => e.currentTarget.select()}
          className="mt-2 w-full rounded-[6px] border p-2 font-mono-tech text-xs"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--line-strong)',
            color: 'var(--ink)',
          }}
        />
      )}
    </div>
  );
}
