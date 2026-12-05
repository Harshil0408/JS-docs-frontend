'use client';

import { useState } from 'react';
import { Download, RotateCcw, Settings, Upload } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLearningStore } from '@/stores/useLearningStore';

export default function SettingsPage() {
  const preferences = useLearningStore((s) => s.preferences);
  const topicProgress = useLearningStore((s) => s.topicProgress);
  const challengeAttempts = useLearningStore((s) => s.challengeAttempts);
  const activeDays = useLearningStore((s) => s.activeDays);
  const lastVisitedTopicId = useLearningStore((s) => s.lastVisitedTopicId);
  const practiceSessions = useLearningStore((s) => s.practiceSessions);
  const questionHistory = useLearningStore((s) => s.questionHistory);
  const revisionSchedule = useLearningStore((s) => s.revisionSchedule);
  const realWorldProgress = useLearningStore((s) => s.realWorldProgress);
  const updatePreferences = useLearningStore((s) => s.updatePreferences);
  const importStateJson = useLearningStore((s) => s.importStateJson);
  const resetProgress = useLearningStore((s) => s.resetProgress);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExport = () => {
    const payload = {
      version: 2,
      topicProgress,
      challengeAttempts,
      activeDays,
      lastVisitedTopicId,
      preferences,
      practiceSessions,
      questionHistory,
      revisionSchedule,
      realWorldProgress,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'frontend-mastery-lab-progress.json';
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Progress backup exported as JSON.');
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importStateJson(text);
    setStatusMessage(
      res.ok ? 'Progress backup imported successfully.' : (res.error ?? 'Import failed.')
    );
    event.target.value = '';
  };

  const handleReset = async () => {
    await resetProgress();
    setConfirmReset(false);
    setStatusMessage('All local learning progress has been reset.');
  };

  return (
    <AppShell breadcrumb="Settings">
      <div className="space-y-6">
        <header className="space-y-1.5 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-accent" />
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Workspace Settings
            </h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Customize theme, Monaco editor ergonomics, playback defaults, and local IndexedDB persistence.
          </p>
        </header>

        <section className="space-y-4 rounded-md border border-border bg-surface p-4">
          <h2 className="text-sm font-semibold text-foreground">Appearance</h2>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-medium text-foreground">Color Theme</p>
              <p className="text-[11px] text-muted-foreground">
                Synced across UI, Monaco editors, and visualizers.
              </p>
            </div>
            <ThemeToggle />
          </div>
        </section>

        <section className="space-y-4 rounded-md border border-border bg-surface p-4">
          <h2 className="text-sm font-semibold text-foreground">
            Editor & Simulator Defaults
          </h2>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-foreground">
                Editor Font Size
              </p>
              <p className="text-[11px] text-muted-foreground">
                Controls Monaco editor text density.
              </p>
            </div>
            <Select
              value={String(preferences.fontSize)}
              onValueChange={(val) =>
                updatePreferences({ fontSize: Number(val) })
              }
            >
              <SelectTrigger className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[12, 13, 14, 15, 16].map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}px
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-foreground">
                Show Line Numbers
              </p>
              <p className="text-[11px] text-muted-foreground">
                Recommended for matching execution pointer lines.
              </p>
            </div>
            <Switch
              checked={preferences.showLineNumbers}
              onCheckedChange={(checked) =>
                updatePreferences({ showLineNumbers: checked })
              }
              aria-label="Toggle editor line numbers"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-foreground">
                Default Auto-Play Speed
              </p>
              <p className="text-[11px] text-muted-foreground">
                Delay between steps during simulator auto-play.
              </p>
            </div>
            <Select
              value={String(preferences.autoPlaySpeedMs)}
              onValueChange={(val) =>
                updatePreferences({ autoPlaySpeedMs: Number(val) })
              }
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="300">Fast (300ms)</SelectItem>
                <SelectItem value="700">Normal (700ms)</SelectItem>
                <SelectItem value="1200">Slow (1200ms)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </section>

        <section className="space-y-4 rounded-md border border-border bg-surface p-4">
          <h2 className="text-sm font-semibold text-foreground">
            Local Persistence (IndexedDB)
          </h2>
          <p className="text-xs text-muted-foreground">
            Progress, bookmarks, solved challenges, and activity streaks are persisted locally in IndexedDB and validated with Zod.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" />
              Export Backup JSON
            </Button>

            <label className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-foreground hover:bg-surface-subtle">
              <Upload className="h-3.5 w-3.5" />
              <span>Import Backup</span>
              <input
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={handleImport}
              />
            </label>

            {!confirmReset ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setConfirmReset(true)}
                className="text-rose-600 dark:text-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Progress
              </Button>
            ) : (
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleReset}
                >
                  Confirm Reset
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>

          {statusMessage ? (
            <p className="text-xs font-medium text-accent">{statusMessage}</p>
          ) : null}
        </section>
      </div>
    </AppShell>
  );
}
