'use client';

import { useState } from 'react';
import { Check, Copy, MessageSquareText } from 'lucide-react';
import type { LocaleDictionary } from '@/i18n/types';

interface PromptGalleryProps {
  section: LocaleDictionary['promptsSection'];
}

export function PromptGallery({ section }: PromptGalleryProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2200);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="min-w-0">
      <div className="grid min-w-0 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {section.items.map((item) => {
          const isCopied = copiedId === item.id;
          return (
            <article
              key={item.id}
              className="surface-panel flex min-w-0 flex-col justify-between gap-4 p-5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <MessageSquareText
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    style={{ color: 'var(--accent-text)' }}
                    aria-hidden="true"
                  />
                  <h3
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    {item.category}
                  </h3>
                </div>

                <blockquote
                  className="mt-3 rounded-[6px] border p-3.5 text-sm leading-relaxed"
                  style={{
                    backgroundColor: 'var(--paper)',
                    borderColor: 'var(--line)',
                    color: 'var(--ink)',
                  }}
                >
                  &ldquo;{item.prompt}&rdquo;
                </blockquote>
              </div>

              <button
                type="button"
                onClick={() => void handleCopy(item.id, item.prompt)}
                className="btn-secondary !min-h-[44px] w-full justify-center !text-xs"
              >
                {isCopied ? (
                  <Check
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={2}
                    style={{ color: 'var(--accent-text)' }}
                    aria-hidden="true"
                  />
                ) : (
                  <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>{isCopied ? section.copiedPrompt : section.copyPrompt}</span>
              </button>
            </article>
          );
        })}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {copiedId ? section.copiedPrompt : ''}
      </p>
    </div>
  );
}
