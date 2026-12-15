'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { AppTooltip } from '@/features/tooltips';

interface CopyCodeButtonProps {
  code: string;
}

export function CopyCodeButton({ code }: CopyCodeButtonProps) {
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
    <AppTooltip
      content={copied ? 'Copied to clipboard' : 'Copy code to clipboard'}
      placement="top"
    >
      <button
        type="button"
        onClick={() => void handleCopy()}
        aria-label="Copy code example"
        className="inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-emerald-500" />
            <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" />
            <span>Copy</span>
          </>
        )}
      </button>
    </AppTooltip>
  );
}
