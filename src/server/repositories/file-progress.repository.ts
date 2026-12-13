import 'server-only';

/**
 * Compatibility re-export: all persistence now runs through the relational SQLite
 * database repository (`databaseRepository`), keeping existing service imports clean.
 */
export {
  createEmptyServerLearningState,
  databaseRepository as fileProgressRepository,
  type ServerCheckedQuestionOutcome,
  type ServerPracticeSessionRecord,
  type ServerPublicProfile,
  type ServerStoredProfile,
} from '@/server/repositories/database.repository';
