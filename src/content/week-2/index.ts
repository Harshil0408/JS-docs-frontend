import type { TopicContentBundle } from '@/content/types';
import { objectCreationPrototypesBundle } from '@/content/week-2/module-d/object-creation-prototypes';
import { constructorsClassesStaticBundle } from '@/content/week-2/module-d/constructors-classes-static';
import { gettersSettersThisBundle } from '@/content/week-2/module-d/getters-setters-this';
import { callApplyBindBundle } from '@/content/week-2/module-d/call-apply-bind';
import { eventLoopQueuesBundle } from '@/content/week-2/module-e/event-loop-queues';
import { callbacksPromisesAsyncAwaitBundle } from '@/content/week-2/module-e/callbacks-promises-async-await';
import { promiseCombinatorsBundle } from '@/content/week-2/module-e/promise-combinators';
import { abortTimeoutsConcurrencyRetriesBundle } from '@/content/week-2/module-e/abort-timeouts-concurrency-retries';
import { raceConditionsDedupBundle } from '@/content/week-2/module-e/race-conditions-dedup-sequential-parallel';

export const WEEK_2_CONTENT_BUNDLES: TopicContentBundle[] = [
  // Module D: Objects & Prototypes
  objectCreationPrototypesBundle,
  constructorsClassesStaticBundle,
  gettersSettersThisBundle,
  callApplyBindBundle,

  // Module E: Asynchronous JavaScript
  eventLoopQueuesBundle,
  callbacksPromisesAsyncAwaitBundle,
  promiseCombinatorsBundle,
  abortTimeoutsConcurrencyRetriesBundle,
  raceConditionsDedupBundle,
];
