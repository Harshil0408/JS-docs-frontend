'use client';

import { useState, type ChangeEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Download, RotateCcw, Settings2, ShieldCheck, Snowflake, Upload } from 'lucide-react';
import { importProgressAction } from '@/app/actions/progress.actions';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Button } from '@/components/ui/button';
import { AppTooltip } from '@/features/tooltips';
import { useLearningStore } from '@/stores/useLearningStore';
import type { EditorPreferences, LearningState } from '@/types/progress';

interface SettingsClientFormProps {
  initialState: LearningState;
  initialProfileLabel: string;
}

export function SettingsClientForm({
  initialState,
  initialProfileLabel,
}: SettingsClientFormProps) {
  const router = useRouter();
  const storePreferences = useLearningStore((s) => s.preferences);
  const storeHydrated = useLearningStore((s) => s.hydrated);
  const storeProfile = useLearningStore((s) => s.serverProfile);
  const activeProfileId = useLearningStore((s) => s.activeProfileId);
  const topicProgress = useLearningStore((s) => s.topicProgress);
  const challengeAttempts = useLearningStore((s) => s.challengeAttempts);
  const activeDays = useLearningStore((s) => s.activeDays);
  const lastVisitedTopicId = useLearningStore((s) => s.lastVisitedTopicId);
  const practiceSessions = useLearningStore((s) => s.practiceSessions);
  const questionHistory = useLearningStore((s) => s.questionHistory);
  const revisionSchedule = useLearningStore((s) => s.revisionSchedule);
  const realWorldProgress = useLearningStore((s) => s.realWorldProgress);

  const updatePreferences = useLearningStore((s) => s.updatePreferences);
  const hydrateFromServerPayload = useLearningStore(
    (s) => s.hydrateFromServerPayload
  );
  const resetProgress = useLearningStore((s) => s.resetProgress);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const preferences: EditorPreferences = storeHydrated
    ? storePreferences
    : initialState.preferences;

  const activeLabel = storeHydrated
    ? storeProfile
      ? `@${storeProfile.username} (${storeProfile.displayName})`
      : 'Guest Learner (Session Cookie)'
    : initialProfileLabel;

  const handleExport = () => {
    const payload = {
      version: 2 as const,
      topicProgress: storeHydrated ? topicProgress : initialState.topicProgress,
      challengeAttempts: storeHydrated
        ? challengeAttempts
        : initialState.challengeAttempts,
      activeDays: storeHydrated ? activeDays : initialState.activeDays,
      lastVisitedTopicId: storeHydrated
        ? lastVisitedTopicId
        : initialState.lastVisitedTopicId,
      preferences,
      practiceSessions: storeHydrated
        ? practiceSessions
        : initialState.practiceSessions,
      questionHistory: storeHydrated
        ? questionHistory
        : initialState.questionHistory,
      revisionSchedule: storeHydrated
        ? revisionSchedule
        : initialState.revisionSchedule,
      realWorldProgress: storeHydrated
        ? realWorldProgress
        : initialState.realWorldProgress,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `frontend-mastery-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Progress backup JSON downloaded.');
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = await importProgressAction(text);
    if (res.ok && res.state) {
      hydrateFromServerPayload({
        state: res.state,
        activeProfileId,
        profile: storeProfile,
      });
      setStatusMessage(
        'Backup imported cleanly to server storage and active Zustand store.'
      );
      router.refresh();
    } else {
      setStatusMessage(res.error ?? 'Failed to import JSON.');
    }
    event.target.value = '';
  };

  const handleReset = async () => {
    await resetProgress();
    setConfirmReset(false);
    setStatusMessage('All workspace progress and challenge history reset.');
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1 border-b border-border pb-4">
        <div className="flex items-center gap-2">
          <Settings2 className="h-4 w-4 text-accent" />
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Workspace Settings &amp; Data
          </h1>
        </div>
        <p className="text-xs text-muted-foreground">
          Configure editor defaults, theme appearance, and export or restore your
          server-persisted progress JSON.
        </p>
      </header>

      {/* Appearance & Editor Settings */}
      <section className="rounded-md border border-border bg-surface p-4 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">
          Appearance &amp; Editor Preferences
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <p className="text-xs font-medium text-foreground">Color Theme</p>
            <p className="text-[11px] text-muted-foreground">
              Switch cleanly between Daylight Paper and Editorial Midnight.
            </p>
          </div>
          <ThemeToggle showSystemReset />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <Snowflake className="h-3.5 w-3.5 text-sky-500 dark:text-sky-300 fml-winter-icon-hover" />
              <p className="text-xs font-medium text-foreground">
                Winter Effects
              </p>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Subtle seasonal snowfall and frosted accents. Automatically pauses
              for background tabs and OS reduced-motion preferences.
            </p>
          </div>
          <AppTooltip
            content={
              preferences.winterEffects !== false
                ? 'Disable seasonal winter animations'
                : 'Enable seasonal winter animations'
            }
            description="Automatically off on code playgrounds and when OS reduced-motion is enabled."
            placement="left"
          >
            <button
              type="button"
              role="switch"
              aria-checked={preferences.winterEffects !== false}
              aria-label="Toggle winter effects"
              onClick={() =>
                updatePreferences({
                  winterEffects: preferences.winterEffects === false,
                })
              }
              className={`inline-flex h-8 items-center gap-2 rounded-md border px-3 text-xs font-medium transition-colors cursor-pointer ${
                preferences.winterEffects !== false
                  ? 'border-accent/40 bg-accent/10 text-foreground'
                  : 'border-border bg-surface text-muted-foreground hover:text-foreground'
              }`}
            >
            <span
              className={`h-2 w-2 rounded-full ${
                preferences.winterEffects !== false
                  ? 'bg-sky-500 dark:bg-sky-300'
                  : 'bg-muted-foreground/40'
              }`}
            />
            {preferences.winterEffects !== false ? 'Enabled' : 'Disabled'}
            </button>
          </AppTooltip>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label
              htmlFor="editor-font-size"
              className="text-xs font-medium text-foreground"
            >
              Editor Font Size
            </label>
            <select
              id="editor-font-size"
              value={preferences.fontSize}
              onChange={(e) =>
                updatePreferences({ fontSize: Number(e.target.value) })
              }
              className="h-8 w-full rounded-md border border-border bg-surface px-2.5 text-xs text-foreground"
            >
              <option value={12}>12 px (Compact)</option>
              <option value={13}>13 px (Default)</option>
              <option value={14}>14 px (Comfortable)</option>
              <option value={16}>16 px (Large)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="editor-line-numbers"
              className="text-xs font-medium text-foreground"
            >
              Line Numbers
            </label>
            <select
              id="editor-line-numbers"
              value={preferences.showLineNumbers ? 'on' : 'off'}
              onChange={(e) =>
                updatePreferences({
                  showLineNumbers: e.target.value === 'on',
                })
              }
              className="h-8 w-full rounded-md border border-border bg-surface px-2.5 text-xs text-foreground"
            >
              <option value="on">Visible</option>
              <option value="off">Hidden</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="autoplay-speed"
              className="text-xs font-medium text-foreground"
            >
              Auto-Play Step Speed
            </label>
            <select
              id="autoplay-speed"
              value={preferences.autoPlaySpeedMs}
              onChange={(e) =>
                updatePreferences({ autoPlaySpeedMs: Number(e.target.value) })
              }
              className="h-8 w-full rounded-md border border-border bg-surface px-2.5 text-xs text-foreground"
            >
              <option value={500}>Fast (500ms)</option>
              <option value={750}>Balanced (750ms)</option>
              <option value={1100}>Study Pace (1100ms)</option>
              <option value={1500}>Slow (1500ms)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Progress Backup & Persistence */}
      <section className="rounded-md border border-border bg-surface p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Progress Persistence &amp; Backups
            </h2>
            <p className="text-xs text-muted-foreground">
              Active learner session:{' '}
              <span className="font-mono text-foreground">{activeLabel}</span> ·
              Stored server-side with automatic v1-to-v2 schema migration on import.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExport}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Backup JSON</span>
          </Button>

          <label className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-foreground hover:bg-surface-subtle">
            <Upload className="h-3.5 w-3.5" />
            <span>Import Backup</span>
            <input
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={(e) => void handleImport(e)}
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
              <span>Reset Progress</span>
            </Button>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => void handleReset()}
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

      {/* Privacy Rights & Account Erasure Link */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface p-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-foreground">
              Privacy Rights, Consent &amp; Account Deletion
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Export authenticated account data, withdraw optional consent, or
            permanently erase your profile and practice sessions.
          </p>
        </div>
        <Link
          href="/privacy-rights"
          className="inline-flex h-8 items-center rounded-md border border-border bg-surface-subtle px-3 text-xs font-medium text-foreground hover:bg-surface"
        >
          Open Privacy Rights Portal →
        </Link>
      </section>
    </div>
  );
}
