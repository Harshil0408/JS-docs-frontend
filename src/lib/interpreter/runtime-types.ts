import type * as Acorn from 'acorn';
import type { ExecutionStepSnapshot, VariableBindingKind } from '@/types/interpreter';

export type RuntimeVal =
  | { type: 'undefined' }
  | { type: 'null' }
  | { type: 'boolean'; value: boolean }
  | { type: 'number'; value: number }
  | { type: 'string'; value: string }
  | { type: 'uninitialized' }
  | { type: 'ref'; heapId: string };

export interface EnvBinding {
  kind: VariableBindingKind;
  value: RuntimeVal;
  mutatedInStep?: boolean;
}

export interface EnvRecord {
  id: string;
  label: string;
  kind: 'global' | 'function' | 'block' | 'closure';
  parentId: string | null;
  bindings: Map<string, EnvBinding>;
}

export type FunctionAstNode =
  | Acorn.FunctionDeclaration
  | Acorn.FunctionExpression
  | Acorn.ArrowFunctionExpression;

export type HeapRecord =
  | {
      id: string;
      kind: 'object';
      label: string;
      properties: Map<string, RuntimeVal>;
      mutatedProps: Set<string>;
      createdAtStep: number;
      mutatedInStep: boolean;
    }
  | {
      id: string;
      kind: 'array';
      label: string;
      elements: RuntimeVal[];
      mutatedIndices: Set<string>;
      createdAtStep: number;
      mutatedInStep: boolean;
    }
  | {
      id: string;
      kind: 'function';
      label: string;
      name: string;
      node: FunctionAstNode;
      closureEnvId: string;
      createdAtStep: number;
      mutatedInStep: boolean;
    };

export interface InternalFrame {
  id: string;
  name: string;
  kind: 'global' | 'function';
  environmentId: string;
  callSiteLine: number | null;
}

export class JsRuntimeException extends Error {
  readonly errorName: string;
  readonly line: number | null;

  constructor(errorName: string, message: string, line: number | null = null) {
    super(`${errorName}: ${message}`);
    this.errorName = errorName;
    this.line = line;
  }
}

export class UnsupportedSyntaxException extends Error {
  readonly nodeType: string;
  readonly line: number | null;

  constructor(nodeType: string, message: string, line: number | null = null) {
    super(message);
    this.nodeType = nodeType;
    this.line = line;
  }
}

export class StepLimitException extends Error {
  constructor(limit: number) {
    super(
      `Execution halted after ${limit} steps to protect the browser (possible infinite loop).`
    );
  }
}

export interface ExecutionTraceResult {
  ok: boolean;
  steps: ExecutionStepSnapshot[];
  error?: {
    kind: 'syntax' | 'unsupported' | 'runtime' | 'limit';
    message: string;
    line: number | null;
  };
}
