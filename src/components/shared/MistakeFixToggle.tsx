"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { InlineMarkdown } from "@/components/shared/InlineMarkdown";

interface MistakeFixToggleProps {
  fix: string;
  errorMessage?: string;
  fixedCode?: string;
  whyFixWorks?: string;
}

export function MistakeFixToggle({
  fix,
  errorMessage,
  fixedCode,
  whyFixWorks,
}: MistakeFixToggleProps) {
  const [showFix, setShowFix] = useState(false);

  return (
    <div className="space-y-2">
      {errorMessage ? (
        <div className="flex items-start gap-2 rounded-sm border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 font-mono text-[11px] text-rose-700 dark:text-rose-300">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span className="break-all">{errorMessage}</span>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setShowFix((v) => !v)}
        className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-accent hover:underline"
      >
        {showFix ? (
          <>
            <ChevronUp className="h-3 w-3" />
            <span>Hide explanation & fix</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3 w-3" />
            <span>Show why it breaks & how to fix</span>
          </>
        )}
      </button>

      {showFix ? (
        <div className="space-y-2 rounded-sm border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-2 text-xs text-emerald-900 dark:text-emerald-200">
          <div className="flex items-start gap-1.5">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <p className="leading-relaxed">
              <InlineMarkdown text={fix} />
            </p>
          </div>

          {fixedCode ? (
            <pre className="overflow-x-auto rounded-sm border border-emerald-500/25 bg-surface px-2.5 py-2 font-mono text-[11px] leading-relaxed text-foreground">
              <code>{fixedCode.trimEnd()}</code>
            </pre>
          ) : null}

          {whyFixWorks ? (
            <p className="text-[11px] leading-relaxed text-emerald-800 dark:text-emerald-300">
              <strong className="font-semibold">Why the fix works: </strong>
              <InlineMarkdown text={whyFixWorks} />
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
