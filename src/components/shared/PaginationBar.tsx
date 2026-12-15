'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  compact?: boolean;
  className?: string;
}

export function PaginationBar({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions,
  compact = false,
  className,
}: PaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  if (totalItems === 0 || (totalPages <= 1 && !onPageSizeChange)) {
    return null;
  }

  const startItem = (safePage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, safePage * pageSize);

  const visiblePages: Array<number | 'ellipsis'> = [];
  if (totalPages <= 5) {
    for (let p = 1; p <= totalPages; p += 1) visiblePages.push(p);
  } else {
    visiblePages.push(1);
    if (safePage > 3) visiblePages.push('ellipsis');
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let p = start; p <= end; p += 1) visiblePages.push(p);
    if (safePage < totalPages - 2) visiblePages.push('ellipsis');
    visiblePages.push(totalPages);
  }

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-muted-foreground',
        className
      )}
    >
      <div className="flex items-center gap-2 font-mono">
        <span>
          {startItem}–{endItem} of {totalItems}
        </span>
        {onPageSizeChange && pageSizeOptions && pageSizeOptions.length > 0 ? (
          <select
            aria-label="Items per page"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-6 cursor-pointer rounded-xs border border-border bg-surface px-1.5 font-mono text-[10px] text-foreground focus:border-accent focus:outline-none"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt} / page
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {totalPages > 1 ? (
        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            aria-label="Previous page"
            className="h-7 px-2 text-[11px]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            {!compact ? <span className="hidden sm:inline">Prev</span> : null}
          </Button>

          {!compact ? (
            <div className="hidden items-center gap-1 sm:flex">
              {visiblePages.map((p, idx) =>
                p === 'ellipsis' ? (
                  <span
                    key={`el-${idx}`}
                    className="px-1 font-mono text-[10px] text-muted-foreground"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onPageChange(p)}
                    aria-current={p === safePage ? 'page' : undefined}
                    className={cn(
                      'h-7 min-w-[28px] cursor-pointer rounded-sm border px-1.5 font-mono text-[11px] transition-colors',
                      p === safePage
                        ? 'border-accent bg-accent/12 font-semibold text-accent'
                        : 'border-border bg-surface text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
                    )}
                  >
                    {p}
                  </button>
                )
              )}
            </div>
          ) : (
            <span className="px-1.5 font-mono text-[10px] text-foreground tabular-nums">
              {safePage}/{totalPages}
            </span>
          )}

          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            aria-label="Next page"
            className="h-7 px-2 text-[11px]"
          >
            {!compact ? <span className="hidden sm:inline">Next</span> : null}
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
