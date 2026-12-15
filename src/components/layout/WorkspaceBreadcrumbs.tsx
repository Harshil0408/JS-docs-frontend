'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { BreadcrumbSegment } from '@/config/navigation';
import { TruncatedText } from '@/features/tooltips';

interface WorkspaceBreadcrumbsProps {
  segments: BreadcrumbSegment[];
}

export function WorkspaceBreadcrumbs({ segments }: WorkspaceBreadcrumbsProps) {
  if (segments.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-1 font-mono text-xs text-muted-foreground">
        {segments.map((seg, idx) => {
          const isLast = idx === segments.length - 1;
          return (
            <li
              key={`${seg.label}-${idx}`}
              className={
                isLast
                  ? 'flex min-w-0 items-center gap-1'
                  : 'flex shrink-0 items-center gap-1'
              }
            >
              {idx > 0 ? (
                <ChevronRight
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 text-muted-foreground/60"
                />
              ) : null}

              {seg.href && !isLast ? (
                <Link
                  href={seg.href}
                  className="rounded-xs px-1 py-0.5 text-muted-foreground transition-colors hover:bg-surface-subtle hover:text-foreground"
                >
                  {seg.label}
                </Link>
              ) : (
                <TruncatedText
                  text={seg.label}
                  lines={1}
                  placement="bottom-start"
                  focusableWhenTruncated
                  className={
                    isLast
                      ? 'min-w-0 font-medium text-foreground'
                      : 'text-muted-foreground'
                  }
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
