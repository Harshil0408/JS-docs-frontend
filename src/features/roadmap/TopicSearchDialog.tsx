'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark, CheckCircle2, Search } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getModuleForTopic, getTopicHref, searchTopics } from '@/config/curriculum';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { useLearningStore } from '@/stores/useLearningStore';

export function TopicSearchDialog() {
  const router = useRouter();
  const open = useLabSessionStore((s) => s.searchDialogOpen);
  const setOpen = useLabSessionStore((s) => s.setSearchDialogOpen);
  const topicProgress = useLearningStore((s) => s.topicProgress);
  const [query, setQuery] = useState('');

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

  const results = useMemo(() => searchTopics(query), [query]);

  const handleSelect = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl p-0 gap-0 overflow-hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Search Frontend Mastery Lab Topics</DialogTitle>
          <DialogDescription>
            Filter topics and concepts across modules.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 border-b border-border px-3 py-2.5 pr-10">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, concepts (e.g. TDZ, structuredClone, currying)…"
            className="h-7 border-0 bg-transparent px-0 text-xs focus-visible:ring-0"
          />
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-muted-foreground">
              No matching topics found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="space-y-0.5">
              {results.map((topic) => {
                const mod = getModuleForTopic(topic.id);
                const record = topicProgress[topic.id];
                const href = getTopicHref(topic);
                return (
                  <li key={topic.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(href)}
                      className="flex w-full items-start justify-between gap-3 rounded-sm px-2.5 py-2 text-left transition-colors hover:bg-surface-subtle cursor-pointer"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-mono text-muted-foreground">
                            {mod?.code}
                          </span>
                          <span className="truncate text-xs font-medium text-foreground">
                            {topic.title}
                          </span>
                        </div>
                        <p className="line-clamp-1 text-[11px] text-muted-foreground">
                          {topic.concepts.join(' · ')}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                        {record?.bookmarked ? (
                          <Bookmark className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        ) : null}
                        {record?.status === 'understood' ? (
                          <Badge variant="success">
                            <CheckCircle2 className="h-3 w-3" />
                            Done
                          </Badge>
                        ) : null}
                      </div>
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
