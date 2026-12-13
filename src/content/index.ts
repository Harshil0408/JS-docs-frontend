import type { TopicContentBundle } from '@/content/types';
import { JS_FOUNDATIONS_BUNDLES } from '@/content/js-foundations/lessons';
import { JS_RUNTIME_BUNDLES } from '@/content/js-runtime/lessons';
import { JS_SYNTAX_BUNDLES } from '@/content/js-syntax/lessons';
import { JS_VARIABLES_BUNDLES } from '@/content/js-variables/lessons';
import { JS_TYPES_BUNDLES } from '@/content/js-types/primitives-conversion';
import { JS_OPS_BUNDLES } from '@/content/js-ops/lessons';
import { JS_FLOW_BUNDLES } from '@/content/js-flow/lessons';
import { JS_OBJECTS_BUNDLES } from '@/content/js-objects/lessons';
import { JS_ARRAYS_BUNDLES } from '@/content/js-arrays/lessons';
import { JS_FUNCTIONS_BUNDLES } from '@/content/js-functions/lessons';
import { JS_COLLECTIONS_BUNDLES } from '@/content/js-collections/lessons';
import { JS_OOP_BUNDLES } from '@/content/js-oop/lessons';
import { JS_MODULES_BUNDLES } from '@/content/js-modules/lessons';
import { JS_ITERATORS_BUNDLES } from '@/content/js-iterators/lessons';
import { JS_ERRORS_BUNDLES } from '@/content/js-errors/lessons';
import { JS_ASYNC_BUNDLES } from '@/content/js-async/lessons';
import { JS_DOM_BUNDLES } from '@/content/js-dom/lessons';
import { JS_NETWORK_BUNDLES } from '@/content/js-network/lessons';
import { JS_BUILTINS_BUNDLES } from '@/content/js-builtins/lessons';
import { JS_ENGINEERING_BUNDLES } from '@/content/js-engineering/lessons';
import { JS_INTERNALS_BUNDLES } from '@/content/js-internals/lessons';
import { WEEK_1_CONTENT_BUNDLES } from '@/content/week-1';
import { WEEK_2_CONTENT_BUNDLES } from '@/content/week-2';

export const ALL_CONTENT_BUNDLES: TopicContentBundle[] = [
  ...JS_FOUNDATIONS_BUNDLES,
  ...JS_RUNTIME_BUNDLES,
  ...JS_SYNTAX_BUNDLES,
  ...JS_VARIABLES_BUNDLES,
  ...JS_TYPES_BUNDLES,
  ...JS_OPS_BUNDLES,
  ...JS_FLOW_BUNDLES,
  ...JS_OBJECTS_BUNDLES,
  ...JS_ARRAYS_BUNDLES,
  ...JS_FUNCTIONS_BUNDLES,
  ...JS_COLLECTIONS_BUNDLES,
  ...JS_OOP_BUNDLES,
  ...JS_MODULES_BUNDLES,
  ...JS_ITERATORS_BUNDLES,
  ...JS_ERRORS_BUNDLES,
  ...JS_ASYNC_BUNDLES,
  ...JS_DOM_BUNDLES,
  ...JS_NETWORK_BUNDLES,
  ...JS_BUILTINS_BUNDLES,
  ...JS_ENGINEERING_BUNDLES,
  ...JS_INTERNALS_BUNDLES,
  ...WEEK_1_CONTENT_BUNDLES,
  ...WEEK_2_CONTENT_BUNDLES,
];

const bundleByTopicId = new Map<string, TopicContentBundle>(
  ALL_CONTENT_BUNDLES.map((bundle) => [bundle.topicId, bundle])
);

export function getTopicContentBundle(
  topicId: string
): TopicContentBundle | undefined {
  return bundleByTopicId.get(topicId);
}
