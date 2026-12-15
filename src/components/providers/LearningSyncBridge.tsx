'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  deleteCodeSnippetAction,
  importProgressAction,
  recordBugLabSolveAction,
  recordChallengeAttemptAction,
  recordDailyPuzzleAction,
  recordFeedAnswerAction,
  recordRealWorldAttemptAction,
  recordRevisionPassAction,
  resetProgressAction,
  resolveMistakeEntryAction,
  revealHintAction,
  saveCodeSnippetAction,
  toggleBookmarkAction,
  toggleNeedsRevisionAction,
  toggleRealWorldExtensionAction,
  toggleUnderstoodAction,
  updateMistakeNoteAction,
  updatePreferencesAction,
  visitTopicAction,
} from '@/app/actions/progress.actions';
import { loadLearningState } from '@/lib/storage/learning-storage';
import {
  registerServerLearningSyncAdapter,
  useLearningStore,
} from '@/stores/useLearningStore';

const LEGACY_MIGRATED_KEY = 'fml_migrated_legacy_v1';

export function LearningSyncBridge() {
  const router = useRouter();

  useEffect(() => {
    registerServerLearningSyncAdapter({
      visitTopic: (topicId) => visitTopicAction({ topicId }),
      toggleUnderstood: async (topicId) => {
        const res = await toggleUnderstoodAction({ topicId });
        if (res.ok) router.refresh();
        return res;
      },
      toggleBookmark: async (topicId) => {
        const res = await toggleBookmarkAction({ topicId });
        if (res.ok) router.refresh();
        return res;
      },
      toggleNeedsRevision: async (topicId) => {
        const res = await toggleNeedsRevisionAction({ topicId });
        if (res.ok) router.refresh();
        return res;
      },
      recordRevisionPass: async (topicId, drillScorePct) => {
        const res = await recordRevisionPassAction({ topicId, drillScorePct });
        if (res.ok) router.refresh();
        return res;
      },
      recordChallengeAttempt: async (params) => {
        const res = await recordChallengeAttemptAction(params);
        if (res.ok && params.solved) router.refresh();
        return res;
      },
      revealHint: (challengeId, topicId, maxHints) =>
        revealHintAction({ challengeId, topicId, maxHints }),
      recordRealWorldAttempt: async (projectId, solved, lastCode) => {
        const res = await recordRealWorldAttemptAction({
          projectId,
          solved,
          lastCode,
        });
        if (res.ok && solved) router.refresh();
        return res;
      },
      toggleRealWorldExtension: async (projectId, taskLabel) => {
        const res = await toggleRealWorldExtensionAction({
          projectId,
          taskLabel,
        });
        if (res.ok) router.refresh();
        return res;
      },
      updatePreferences: async (partial) => {
        const res = await updatePreferencesAction(partial);
        if (res.ok) router.refresh();
        return res;
      },
      saveCodeSnippet: async (params) => {
        const res = await saveCodeSnippetAction(params);
        if (res.ok) router.refresh();
        return res;
      },
      deleteCodeSnippet: async (id) => {
        const res = await deleteCodeSnippetAction({ id });
        if (res.ok) router.refresh();
        return res;
      },
      updateMistakeNote: async (id, note) => {
        const res = await updateMistakeNoteAction({ id, note });
        if (res.ok) router.refresh();
        return res;
      },
      resolveMistakeEntry: async (id) => {
        const res = await resolveMistakeEntryAction({ id });
        if (res.ok) router.refresh();
        return res;
      },
      recordDailyPuzzle: async (params) => {
        const res = await recordDailyPuzzleAction(params);
        if (res.ok) router.refresh();
        return res;
      },
      recordFeedAnswer: async (params) => {
        const res = await recordFeedAnswerAction(params);
        return res;
      },
      recordBugLabSolve: async (bugId) => {
        const res = await recordBugLabSolveAction({ bugId });
        if (res.ok) router.refresh();
        return res;
      },
      importProgress: async (rawJson) => {
        const res = await importProgressAction(rawJson);
        if (res.ok) router.refresh();
        return res;
      },
      resetProgress: async () => {
        const res = await resetProgressAction();
        router.refresh();
        return res;
      },
    });

    let cancelled = false;

    const bootstrapSessionAndMigration = async () => {
      const current = useLearningStore.getState();
      if (!current.hydrated && !current.hydrating) {
        await current.hydrate();
      }
      if (cancelled) return;

      try {
        if (localStorage.getItem(LEGACY_MIGRATED_KEY)) return;
        const postHydrate = useLearningStore.getState();
        const serverIsEmpty =
          Object.keys(postHydrate.topicProgress).length === 0 &&
          Object.keys(postHydrate.challengeAttempts).length === 0 &&
          postHydrate.practiceSessions.length === 0 &&
          postHydrate.activeDays.length === 0;

        if (!serverIsEmpty) {
          localStorage.setItem(LEGACY_MIGRATED_KEY, '1');
          return;
        }

        const legacy = await loadLearningState('guest');
        const hasLegacyProgress =
          Object.keys(legacy.topicProgress).length > 0 ||
          Object.keys(legacy.challengeAttempts).length > 0 ||
          legacy.practiceSessions.length > 0 ||
          legacy.activeDays.length > 0;

        localStorage.setItem(LEGACY_MIGRATED_KEY, '1');
        if (!hasLegacyProgress || cancelled) return;

        const res = await importProgressAction(JSON.stringify(legacy));
        if (res.ok && res.state && !cancelled) {
          useLearningStore.getState().hydrateFromServerPayload({
            state: res.state,
            activeProfileId: postHydrate.activeProfileId,
            profile: postHydrate.serverProfile,
            profiles: postHydrate.serverProfiles,
          });
          router.refresh();
        }
      } catch {
        // Ignore storage read errors in restricted contexts
      }
    };

    void bootstrapSessionAndMigration();

    return () => {
      cancelled = true;
      registerServerLearningSyncAdapter(null);
    };
  }, [router]);

  return null;
}
