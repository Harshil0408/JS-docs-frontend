export type ExecutionPhase =
  | 'creation'
  | 'execution'
  | 'return'
  | 'error'
  | 'complete';

export type VariableBindingKind = 'var' | 'let' | 'const' | 'function' | 'param';

export interface SerializedValue {
  kind:
    | 'primitive'
    | 'uninitialized'
    | 'function'
    | 'reference'
    | 'undefined';
  display: string;
  primitiveType?: 'string' | 'number' | 'boolean' | 'null' | 'undefined' | 'bigint';
  heapId?: string;
}

export interface VariableBinding {
  name: string;
  bindingKind: VariableBindingKind;
  value: SerializedValue;
  initialized: boolean;
  mutatedInStep?: boolean;
}

export interface LexicalEnvironmentSnapshot {
  id: string;
  label: string;
  parentId: string | null;
  kind: 'global' | 'function' | 'block' | 'closure';
  bindings: VariableBinding[];
  isActiveLookupTarget?: boolean;
  lookupResolvedName?: string;
}

export interface CallStackFrameSnapshot {
  id: string;
  name: string;
  kind: 'global' | 'function';
  environmentId: string;
  callSiteLine: number | null;
}

export interface HeapPropertyEntry {
  key: string;
  value: SerializedValue;
  mutatedInStep?: boolean;
}

export interface HeapObjectSnapshot {
  id: string;
  kind: 'object' | 'array' | 'function';
  label: string;
  properties: HeapPropertyEntry[];
  reachable: boolean;
  referenceCount: number;
  createdAtStep: number;
  mutatedInStep?: boolean;
  /** For function heap objects, captures outer LexicalEnvironment id */
  closureEnvironmentId?: string | null;
}

export interface ConsoleEntry {
  id: string;
  type: 'log' | 'warn' | 'error';
  text: string;
  stepIndex: number;
  line: number | null;
}

export interface ExecutionStepSnapshot {
  stepIndex: number;
  phase: ExecutionPhase;
  line: number | null;
  column: number | null;
  description: string;
  callStack: CallStackFrameSnapshot[];
  environments: LexicalEnvironmentSnapshot[];
  activeEnvironmentId: string;
  heap: HeapObjectSnapshot[];
  consoleOutput: ConsoleEntry[];
  errorMessage?: string;
  scopeLookupPath?: string[];
}

export interface LabTelemetrySummary {
  topicId: string;
  labTitle: string;
  engineMode: 'ast-interpreter' | 'web-worker-sandbox' | 'instrumented-runtime';
  stepIndex: number;
  totalSteps: number;
  phase: string;
  activeLine: number | null;
  activeFrameName: string;
  callStackDepth: number;
  heapObjectCount: number;
  reachableHeapCount: number;
  statusNote: string;
}
