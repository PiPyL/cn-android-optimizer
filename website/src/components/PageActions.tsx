'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  Link2,
  Share2,
  Sparkles,
} from 'lucide-react';
import type { LocaleDictionary } from '@/i18n/types';

interface PageActionsProps {
  title: string;
  canonicalUrl: string;
  markdownUrl: string;
  markdownPath: string;
  labels: LocaleDictionary['pageActions'];
}

const buildPrompt = (mdUrl: string) =>
  `Read ${mdUrl} and help me apply or troubleshoot CN Android Optimizer safely.`;

export function PageActions({
  title,
  canonicalUrl,
  markdownUrl,
  markdownPath,
  labels,
}: PageActionsProps) {
  const [status, setStatus] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [fallbackText, setFallbackText] = useState('');
  const [aiOpen, setAiOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAiOpen(false);
    };
    const onOutside = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAiOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onOutside);
    };
  }, []);

  const flash = (key: string, message: string) => {
    setCopiedKey(key);
    setStatus(message);
    setFallbackText('');
    window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2400);
  };

  const copyPlainText = async (value: string, key: string, message: string) => {
    try {
      await navigator.clipboard.writeText(value);
      flash(key, message);
    } catch {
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
            const text = await res.text();
            await copyPlainText(text, 'md', labels.copiedMarkdown);
          } catch {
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
        setFallbackText(markdownUrl);
        setStatus(labels.copyFailed);
      });
  };

  const openGemini = () => {
    setAiOpen(false);
    window.open('https://gemini.google.com/app', '_blank', 'noopener,noreferrer');
    void copyPlainText(buildPrompt(markdownUrl), 'gemini', labels.copiedGeminiPrompt);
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

  const aiLinks = [
    {
      label: labels.openChatGpt,
      href: `https://chatgpt.com/?${new URLSearchParams({
        hints: 'search',
        prompt: buildPrompt(markdownUrl),
      }).toString()}`,
    },
    {
      label: labels.openClaude,
      href: `https://claude.ai/new?${new URLSearchParams({
        q: buildPrompt(markdownUrl),
      }).toString()}`,
    },
    {
      label: labels.openPerplexity,
      href: `https://www.perplexity.ai/search?${new URLSearchParams({
        q: buildPrompt(markdownUrl),
      }).toString()}`,
    },
  ];

  return (
    <div className="mt-6">
      <div
        role="group"
        aria-label={labels.groupLabel}
        className="flex flex-wrap items-center gap-2"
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

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setAiOpen((v) => !v)}
            aria-expanded={aiOpen}
            aria-haspopup="menu"
            className="btn-ghost !min-h-[44px] !border !px-3 !text-xs"
            style={{ borderColor: 'var(--line)' }}
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{labels.openInAi}</span>
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>

          {aiOpen && (
            <div
              role="menu"
              className="absolute start-0 top-full z-40 mt-2 w-52 rounded-[8px] border p-1.5"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line-strong)',
                boxShadow: 'var(--shadow-popover)',
              }}
            >
              {aiLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setAiOpen(false)}
                  className="flex min-h-[40px] items-center justify-between rounded-[6px] px-3 py-1.5 text-xs font-medium hover:bg-black/5"
                  style={{ color: 'var(--ink)' }}
                >
                  <span>{item.label}</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </a>
              ))}
              <button
                type="button"
                role="menuitem"
                onClick={openGemini}
                className="flex min-h-[40px] w-full items-center justify-between rounded-[6px] px-3 py-1.5 text-start text-xs font-medium hover:bg-black/5"
                style={{ color: 'var(--ink)' }}
              >
                <span>{labels.openGemini}</span>
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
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
