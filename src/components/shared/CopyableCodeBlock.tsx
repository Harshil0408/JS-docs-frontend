'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface CopyableCodeBlockProps {
  code: string;
  label?: string;
  output?: string;
  className?: string;
}

export function CopyableCodeBlock({
  code,
  label = 'js',
  output,
  className,
}: CopyableCodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API may be restricted in non-HTTPS contexts
    }
  };

  return (
    <div
      className={cn(
        'overflow-hidden rounded-md border border-border bg-surface',
        className
      )}
    >
      <div className="flex h-8 items-center justify-between border-b border-border bg-surface-subtle/60 px-3">
        <span className="font-mono text-[11px] text-muted-foreground">
          {label}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label="Copy code example"
          className="inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-500" />
              <span className="text-emerald-600 dark:text-emerald-400">
                Copied
              </span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-foreground">
        <code>{code}</code>
      </pre>

      {output !== undefined ? (
        <div className="border-t border-border bg-surface-subtle/35 px-3 py-2 font-mono text-[11px] text-muted-foreground">
          <span className="font-semibold text-foreground">Output: </span>
          <span>{output}</span>
        </div>
      ) : null}
    </div>
  );
}
