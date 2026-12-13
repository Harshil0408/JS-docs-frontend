import {
  CALL_STACK_TOPIC,
  CLOSURES_LEXICAL_ENV_TOPIC,
  CREATION_EXECUTION_PHASES_TOPIC,
  CURRYING_PARTIAL_TOPIC,
  DEEP_COPY_TOPIC,
  EXECUTION_CONTEXTS_TOPIC,
  FUNCTION_COMPOSITION_TOPIC,
  GARBAGE_COLLECTION_TOPIC,
  HOISTING_TDZ_TOPIC,
  IIFE_MODULES_TOPIC,
  LEXICAL_SCOPE_CHAIN_TOPIC,
  OBJECT_REFERENCES_MUTATION_TOPIC,
  PASS_BY_VALUE_TOPIC,
  PRIMITIVE_VS_REFERENCE_TOPIC,
  SHALLOW_COPY_TOPIC,
} from '@/config/weeks/week-1';
import type { WeekDefinition } from '@/types/curriculum';

export const STAGE_5: WeekDefinition = {
  id: 'stage-5',
  number: 5,
  slug: 'stage-5',
  stageLabel: 'Stage 5',
  title: 'Stage 5: Memory, Execution Internals & Closures',
  subtitle:
    'Visualize how JavaScript stores Stack bindings and Heap references, executes Creation vs. Execution phases, runs the Call Stack and Lexical Scope Chain, and retains private closures.',
  status: 'available',
  modules: [
    {
      id: 'js-memory-references',
      code: 'Group 12',
      title: 'Memory, References, Cloning & Garbage Collection',
      description:
        'Understand value vs. Heap pointer copying, call-by-sharing arguments, shallow vs. deep `structuredClone`, and Mark-and-Sweep reachability.',
      topics: [
        PRIMITIVE_VS_REFERENCE_TOPIC,
        OBJECT_REFERENCES_MUTATION_TOPIC,
        PASS_BY_VALUE_TOPIC,
        SHALLOW_COPY_TOPIC,
        DEEP_COPY_TOPIC,
        GARBAGE_COLLECTION_TOPIC,
      ],
    },
    {
      id: 'js-execution-internals',
      code: 'Group 13',
      title: 'Execution Context, Call Stack, Hoisting & Scope',
      description:
        'Step inside Global and Function Execution Contexts, two-phase binding creation, LIFO Call Stack frames, Temporal Dead Zone errors, and static scope chains.',
      topics: [
        EXECUTION_CONTEXTS_TOPIC,
        CREATION_EXECUTION_PHASES_TOPIC,
        CALL_STACK_TOPIC,
        HOISTING_TDZ_TOPIC,
        LEXICAL_SCOPE_CHAIN_TOPIC,
      ],
    },
    {
      id: 'js-closures-functional',
      code: 'Group 14',
      title: 'Closures, IIFEs, Currying & Composition',
      description:
        'Apply retained lexical environments for private encapsulated state, immediately-invoked isolation, curried factories, and composable `pipe` workflows.',
      topics: [
        CLOSURES_LEXICAL_ENV_TOPIC,
        IIFE_MODULES_TOPIC,
        CURRYING_PARTIAL_TOPIC,
        FUNCTION_COMPOSITION_TOPIC,
      ],
    },
  ],
};
