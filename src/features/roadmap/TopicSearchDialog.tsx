'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark, CheckCircle2, Loader2, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ALL_PRIMARY_NAV_ITEMS } from '@/config/navigation';
import { AppTooltip, TruncatedText } from '@/features/tooltips';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

interface SearchHit {
  id: string;
  kind: 'lesson' | 'group' | 'project' | 'destination';
  title: string;
  href: string;
  badge: string;
  concepts: string[];
  excerpt?: string;
}

const SUGGESTED_QUERIES = [
  'NaN',
  'SyntaxError',
  'closures',
  'shallow copy',
  'debounce',
  'event bubbling',
  'Promise.all',
  'temporal dead zone',
];

const WORKSPACE_DESTINATIONS: SearchHit[] = [
  ...ALL_PRIMARY_NAV_ITEMS.map((item) => ({
    id: `dest-${item.id}`,
    kind: 'destination' as const,
    title: item.label,
    href: item.href,
    badge: 'Workspace',
    concepts: [item.section],
    excerpt: item.description,
  })),
  {
    id: 'dest-settings',
    kind: 'destination',
    title: 'Settings & Backup',
    href: '/settings',
    badge: 'Workspace',
    concepts: ['preferences', 'theme', 'export', 'winter'],
    excerpt: 'Configure editor defaults, theme, Winter Effects, and JSON backups.',
  },
];

export function TopicSearchDialog() {
  const router = useRouter();
  const open = useLabSessionStore((s) => s.searchDialogOpen);
  const setOpen = useLabSessionStore((s) => s.setSearchDialogOpen);
  const topicProgress = useLearningStore((s) => s.topicProgress);
  const [query, setQuery] = useState('');
  const [remoteHits, setRemoteHits] = useState<SearchHit[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  // Full-content server search (debounced) across all 124 lessons, errors, mistakes, code & groups
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as { results: SearchHit[] };
          setRemoteHits(data.results);
          setSelectedIndex(0);
        }
      } catch {
        // Ignore abort or offline errors
      } finally {
        setSearching(false);
      }
    }, 150);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORKSPACE_DESTINATIONS;
    const matchedDestinations = WORKSPACE_DESTINATIONS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.excerpt ?? '').toLowerCase().includes(q) ||
        item.concepts.some((c) => c.toLowerCase().includes(q))
    );
    return [...matchedDestinations, ...(remoteHits ?? [])].slice(0, 20);
  }, [remoteHits, query]);

  const handleSelect = (href: string) => {
    setOpen(false);
    setQuery('');
    setRemoteHits(null);
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl gap-0 overflow-hidden p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Search JavaScript Docs &amp; Concepts</DialogTitle>
          <DialogDescription>
            Full-content search across all 124 JavaScript lessons, errors,
            mistakes, code examples, and builds.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 border-b border-border px-3 py-2.5 pr-10">
          {searching ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-accent" />
          ) : (
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          )}
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((i) => Math.min(results.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && results[selectedIndex]) {
                e.preventDefault();
                handleSelect(results[selectedIndex]!.href);
              }
            }}
            placeholder="Search concepts, errors, or patterns (e.g. NaN, SyntaxError, debounce)..."
            className="border-0 bg-transparent px-0 focus-visible:ring-0"
            autoFocus
          />
        </div>

        {/* Suggested quick searches when input is empty */}
        {!query.trim() ? (
          <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-surface-subtle/40 px-3 py-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Try:
            </span>
            {SUGGESTED_QUERIES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="cursor-pointer rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-muted-foreground hover:border-accent/50 hover:text-foreground"
              >
                {term}
              </button>
            ))}
          </div>
        ) : null}

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className="text-xs font-medium text-foreground">
                No lessons matched &ldquo;{query}&rdquo;
              </p>
              <p className="text-[11px] text-muted-foreground">
                Try a broader JavaScript term like &ldquo;closures&rdquo;,
                &ldquo;Promise&rdquo;, or &ldquo;SyntaxError&rdquo;.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((item, idx) => {
                const progress = topicProgress[item.id];
                const isSelected = idx === selectedIndex;
                return (
                  <li key={`${item.kind}-${item.id}`}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item.href)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={cn(
                        'flex w-full cursor-pointer flex-col gap-1 rounded-sm px-2.5 py-2 text-left transition-colors',
                        isSelected
                          ? 'bg-accent/12 text-foreground'
                          : 'hover:bg-surface-subtle'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-2">
                          <Badge
                            variant={
                              item.kind === 'lesson' ? 'outline' : 'accent'
                            }
                            className="shrink-0 font-mono text-[10px]"
                          >
                            {item.badge}
                          </Badge>
                          <TruncatedText
                            text={item.title}
                            lines={1}
                            placement="top-start"
                            className="text-xs font-medium text-foreground"
                          />
                        </span>
                        <span className="flex shrink-0 items-center gap-1">
                          {progress?.bookmarked ? (
                            <AppTooltip content="Saved for later" placement="left">
                              <span>
                                <Bookmark className="h-3 w-3 fill-amber-500 text-amber-500" />
                              </span>
                            </AppTooltip>
                          ) : null}
                          {progress?.status === 'understood' ? (
                            <AppTooltip content="Understood" placement="left">
                              <span>
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                              </span>
                            </AppTooltip>
                          ) : null}
                        </span>
                      </div>
                      {item.excerpt ? (
                        <TruncatedText
                          text={item.excerpt}
                          as="p"
                          lines={1}
                          placement="bottom-start"
                          className="text-[11px] text-muted-foreground"
                        />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
