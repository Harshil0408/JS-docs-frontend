import type { TopicContentBundle } from '@/content/types';
import { executionContextsBundle } from '@/content/week-1/module-a/execution-contexts';
import { creationExecutionPhasesBundle } from '@/content/week-1/module-a/creation-execution-phases';
import { callStackBundle } from '@/content/week-1/module-a/call-stack';
import { hoistingTdzBundle } from '@/content/week-1/module-a/hoisting-tdz';
import { lexicalScopeChainBundle } from '@/content/week-1/module-a/lexical-scope-chain';
import { varLetConstBundle } from '@/content/week-1/module-a/var-let-const';
import { primitiveVsReferenceBundle } from '@/content/week-1/module-b/primitive-vs-reference';
import { objectReferencesMutationBundle } from '@/content/week-1/module-b/object-references-mutation';
import { passByValueBundle } from '@/content/week-1/module-b/pass-by-value';
import { shallowCopyBundle } from '@/content/week-1/module-b/shallow-copy';
import { deepCopyStructuredCloneBundle } from '@/content/week-1/module-b/deep-copy-structured-clone';
import { garbageCollectionBundle } from '@/content/week-1/module-b/garbage-collection';
import { functionFormsBundle } from '@/content/week-1/module-c/function-forms';
import { callbacksHofBundle } from '@/content/week-1/module-c/callbacks-hof';
import { closuresLexicalEnvBundle } from '@/content/week-1/module-c/closures-lexical-env';
import { iifeModulesBundle } from '@/content/week-1/module-c/iife-modules';
import { curryingPartialApplicationBundle } from '@/content/week-1/module-c/currying-partial-application';
import { functionCompositionBundle } from '@/content/week-1/module-c/function-composition';
import { pureFunctionsSideEffectsBundle } from '@/content/week-1/module-c/pure-functions-side-effects';

export const WEEK_1_CONTENT_BUNDLES: TopicContentBundle[] = [
  executionContextsBundle,
  creationExecutionPhasesBundle,
  callStackBundle,
  hoistingTdzBundle,
  lexicalScopeChainBundle,
  varLetConstBundle,
  primitiveVsReferenceBundle,
  objectReferencesMutationBundle,
  passByValueBundle,
  shallowCopyBundle,
  deepCopyStructuredCloneBundle,
  garbageCollectionBundle,
  functionFormsBundle,
  callbacksHofBundle,
  closuresLexicalEnvBundle,
  iifeModulesBundle,
  curryingPartialApplicationBundle,
  functionCompositionBundle,
  pureFunctionsSideEffectsBundle,
];

const bundleByTopicId = new Map<string, TopicContentBundle>(
  WEEK_1_CONTENT_BUNDLES.map((bundle) => [bundle.topicId, bundle])
);

export function getTopicContentBundle(
  topicId: string
): TopicContentBundle | undefined {
  return bundleByTopicId.get(topicId);
}
