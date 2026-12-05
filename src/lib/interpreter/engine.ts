import * as acorn from 'acorn';
import type * as Acorn from 'acorn';
import {
  JsRuntimeException,
  StepLimitException,
  UnsupportedSyntaxException,
  type EnvBinding,
  type EnvRecord,
  type ExecutionTraceResult,
  type FunctionAstNode,
  type HeapRecord,
  type InternalFrame,
  type RuntimeVal,
} from '@/lib/interpreter/runtime-types';
import {
  captureSnapshot,
  formatConsoleArg,
} from '@/lib/interpreter/snapshot-serializer';
import type {
  ConsoleEntry,
  ExecutionPhase,
  ExecutionStepSnapshot,
} from '@/types/interpreter';

const MAX_STEPS = 600;

class ReturnSignal {
  readonly value: RuntimeVal;
  constructor(value: RuntimeVal) {
    this.value = value;
  }
}

class BreakSignal {}
class ContinueSignal {}

function getLine(node: Acorn.Node | null | undefined): number | null {
  return node?.loc?.start.line ?? null;
}

function getColumn(node: Acorn.Node | null | undefined): number | null {
  return node?.loc?.start.column ?? null;
}

function isTruthy(val: RuntimeVal): boolean {
  switch (val.type) {
    case 'undefined':
    case 'null':
    case 'uninitialized':
      return false;
    case 'boolean':
      return val.value;
    case 'number':
      return val.value !== 0 && !Number.isNaN(val.value);
    case 'string':
      return val.value.length > 0;
    case 'ref':
      return true;
  }
}

function toJsNumber(val: RuntimeVal, heap: Map<string, HeapRecord>): number {
  switch (val.type) {
    case 'number':
      return val.value;
    case 'boolean':
      return val.value ? 1 : 0;
    case 'null':
      return 0;
    case 'undefined':
      return NaN;
    case 'string': {
      const trimmed = val.value.trim();
      return trimmed === '' ? 0 : Number(trimmed);
    }
    case 'ref': {
      const rec = heap.get(val.heapId);
      if (rec?.kind === 'array') {
        if (rec.elements.length === 0) return 0;
        if (rec.elements.length === 1) return toJsNumber(rec.elements[0], heap);
      }
      return NaN;
    }
    case 'uninitialized':
      return NaN;
  }
}

function toJsString(val: RuntimeVal, heap: Map<string, HeapRecord>): string {
  switch (val.type) {
    case 'string':
      return val.value;
    case 'number':
      return String(val.value);
    case 'boolean':
      return String(val.value);
    case 'null':
      return 'null';
    case 'undefined':
      return 'undefined';
    case 'uninitialized':
      return '<uninitialized>';
    case 'ref': {
      const rec = heap.get(val.heapId);
      if (!rec) return '[object Object]';
      if (rec.kind === 'array') {
        return rec.elements.map((el) => toJsString(el, heap)).join(',');
      }
      if (rec.kind === 'function') {
        return `function ${rec.name || 'anonymous'}() { ... }`;
      }
      return '[object Object]';
    }
  }
}

function strictEquals(a: RuntimeVal, b: RuntimeVal): boolean {
  if (a.type !== b.type) return false;
  switch (a.type) {
    case 'undefined':
    case 'null':
    case 'uninitialized':
      return true;
    case 'boolean':
      return b.type === 'boolean' && a.value === b.value;
    case 'number':
      return b.type === 'number' && a.value === b.value;
    case 'string':
      return b.type === 'string' && a.value === b.value;
    case 'ref':
      return b.type === 'ref' && a.heapId === b.heapId;
  }
}

function looseEquals(
  a: RuntimeVal,
  b: RuntimeVal,
  heap: Map<string, HeapRecord>
): boolean {
  if (a.type === b.type) return strictEquals(a, b);
  if (
    (a.type === 'null' && b.type === 'undefined') ||
    (a.type === 'undefined' && b.type === 'null')
  ) {
    return true;
  }
  if (a.type === 'number' && b.type === 'string') {
    return a.value === toJsNumber(b, heap);
  }
  if (a.type === 'string' && b.type === 'number') {
    return toJsNumber(a, heap) === b.value;
  }
  if (a.type === 'boolean') {
    return looseEquals({ type: 'number', value: a.value ? 1 : 0 }, b, heap);
  }
  if (b.type === 'boolean') {
    return looseEquals(a, { type: 'number', value: b.value ? 1 : 0 }, heap);
  }
  return false;
}

class InterpreterEngine {
  private envCounter = 0;
  private heapCounter = 0;
  private frameCounter = 0;
  private stepCounter = 0;

  private readonly environments = new Map<string, EnvRecord>();
  private readonly heap = new Map<string, HeapRecord>();
  private readonly callStack: InternalFrame[] = [];
  private readonly consoleOutput: ConsoleEntry[] = [];
  private readonly steps: ExecutionStepSnapshot[] = [];

  private activeEnvId = 'env_global';
  private lastLookupPath: string[] | undefined;
  private lastResolvedEnvId: string | undefined;
  private lastResolvedName: string | undefined;

  execute(code: string): ExecutionTraceResult {
    let ast: Acorn.Program;
    try {
      ast = acorn.parse(code, {
        ecmaVersion: 'latest',
        sourceType: 'script',
        locations: true,
      });
    } catch (err) {
      const syntaxErr = err as Error & { loc?: { line: number } };
      return {
        ok: false,
        steps: [],
        error: {
          kind: 'syntax',
          message: syntaxErr.message,
          line: syntaxErr.loc?.line ?? null,
        },
      };
    }

    const globalEnv: EnvRecord = {
      id: 'env_global',
      label: 'Global',
      kind: 'global',
      parentId: null,
      bindings: new Map(),
    };
    this.environments.set(globalEnv.id, globalEnv);
    this.activeEnvId = globalEnv.id;

    this.callStack.push({
      id: `frame_${++this.frameCounter}`,
      name: 'Global',
      kind: 'global',
      environmentId: globalEnv.id,
      callSiteLine: null,
    });

    try {
      const statements: Acorn.Statement[] = ast.body.map((node) => {
        if (
          node.type === 'ImportDeclaration' ||
          node.type === 'ExportAllDeclaration' ||
          node.type === 'ExportDefaultDeclaration' ||
          node.type === 'ExportNamedDeclaration'
        ) {
          throw new UnsupportedSyntaxException(
            node.type,
            'ES module import/export statements are not supported in script stepper mode.',
            getLine(node)
          );
        }
        return node;
      });

      this.hoistScopeDeclarations(statements, globalEnv);
      this.emitStep(
        'creation',
        1,
        0,
        'Global Execution Context: Memory Creation Phase (hoisted var, function & TDZ bindings)'
      );

      for (const stmt of statements) {
        if (stmt.type === 'FunctionDeclaration') {
          continue;
        }
        const signal = this.executeStatement(stmt);
        if (signal instanceof ReturnSignal) {
          throw new UnsupportedSyntaxException(
            'ReturnStatement',
            'Top-level return is not supported outside functions.',
            getLine(stmt)
          );
        }
      }

      this.emitStep(
        'complete',
        getLine(statements[statements.length - 1]) ?? 1,
        0,
        'Script execution completed.'
      );

      return { ok: true, steps: this.steps };
    } catch (err) {
      if (err instanceof UnsupportedSyntaxException) {
        this.emitStep(
          'error',
          err.line,
          null,
          `Unsupported syntax (${err.nodeType}): ${err.message}`,
          err.message
        );
        return {
          ok: false,
          steps: this.steps,
          error: {
            kind: 'unsupported',
            message: err.message,
            line: err.line,
          },
        };
      }

      if (err instanceof StepLimitException) {
        this.emitStep('error', null, null, err.message, err.message, true);
        return {
          ok: false,
          steps: this.steps,
          error: {
            kind: 'limit',
            message: err.message,
            line: null,
          },
        };
      }

      if (err instanceof JsRuntimeException) {
        this.consoleOutput.push({
          id: `log_${this.consoleOutput.length + 1}`,
          type: 'error',
          text: err.message,
          stepIndex: this.stepCounter,
          line: err.line,
        });
        this.emitStep('error', err.line, null, err.message, err.message, true);
        return {
          ok: false,
          steps: this.steps,
          error: {
            kind: 'runtime',
            message: err.message,
            line: err.line,
          },
        };
      }

      const fallbackMessage =
        err instanceof Error ? err.message : 'Unexpected execution error';
      this.emitStep('error', null, null, fallbackMessage, fallbackMessage, true);
      return {
        ok: false,
        steps: this.steps,
        error: {
          kind: 'runtime',
          message: fallbackMessage,
          line: null,
        },
      };
    }
  }

  private clearStepHighlights(): void {
    for (const env of this.environments.values()) {
      for (const binding of env.bindings.values()) {
        binding.mutatedInStep = false;
      }
    }
    for (const rec of this.heap.values()) {
      rec.mutatedInStep = false;
      if (rec.kind === 'object') {
        rec.mutatedProps.clear();
      } else if (rec.kind === 'array') {
        rec.mutatedIndices.clear();
      }
    }
    this.lastLookupPath = undefined;
    this.lastResolvedEnvId = undefined;
    this.lastResolvedName = undefined;
  }

  private emitStep(
    phase: ExecutionPhase,
    line: number | null,
    column: number | null,
    description: string,
    errorMessage?: string,
    bypassLimit = false
  ): void {
    if (!bypassLimit && this.stepCounter >= MAX_STEPS) {
      throw new StepLimitException(MAX_STEPS);
    }
    const snapshot = captureSnapshot({
      stepIndex: this.stepCounter,
      phase,
      line,
      column,
      description,
      callStack: this.callStack,
      environments: this.environments,
      activeEnvironmentId: this.activeEnvId,
      heap: this.heap,
      consoleOutput: this.consoleOutput,
      errorMessage,
      scopeLookupPath: this.lastLookupPath,
      resolvedEnvId: this.lastResolvedEnvId,
      resolvedName: this.lastResolvedName,
    });
    this.steps.push(snapshot);
    this.stepCounter += 1;
    this.clearStepHighlights();
  }

  private createEnv(
    label: string,
    kind: EnvRecord['kind'],
    parentId: string | null
  ): EnvRecord {
    const env: EnvRecord = {
      id: `env_${++this.envCounter}`,
      label,
      kind,
      parentId,
      bindings: new Map(),
    };
    this.environments.set(env.id, env);
    return env;
  }

  private allocObject(
    props: Array<[string, RuntimeVal]>,
    label = 'Object'
  ): RuntimeVal {
    const id = `@obj_${++this.heapCounter}`;
    const map = new Map<string, RuntimeVal>();
    for (const [k, v] of props) {
      map.set(k, v);
    }
    this.heap.set(id, {
      id,
      kind: 'object',
      label,
      properties: map,
      mutatedProps: new Set(),
      createdAtStep: this.stepCounter,
      mutatedInStep: true,
    });
    return { type: 'ref', heapId: id };
  }

  private allocArray(elements: RuntimeVal[], label = 'Array'): RuntimeVal {
    const id = `@arr_${++this.heapCounter}`;
    this.heap.set(id, {
      id,
      kind: 'array',
      label,
      elements: [...elements],
      mutatedIndices: new Set(),
      createdAtStep: this.stepCounter,
      mutatedInStep: true,
    });
    return { type: 'ref', heapId: id };
  }

  private allocFunction(
    name: string,
    node: FunctionAstNode,
    closureEnvId: string
  ): RuntimeVal {
    const id = `@fn_${++this.heapCounter}`;
    this.heap.set(id, {
      id,
      kind: 'function',
      label: `ƒ ${name || 'anonymous'}()`,
      name: name || 'anonymous',
      node,
      closureEnvId,
      createdAtStep: this.stepCounter,
      mutatedInStep: false,
    });
    return { type: 'ref', heapId: id };
  }

  private getNearestVariableEnv(env: EnvRecord): EnvRecord {
    let cursor: EnvRecord | undefined = env;
    while (cursor) {
      if (cursor.kind === 'global' || cursor.kind === 'function') {
        return cursor;
      }
      cursor = cursor.parentId
        ? this.environments.get(cursor.parentId)
        : undefined;
    }
    return this.environments.get('env_global')!;
  }

  private hoistVarNamesInStatements(
    statements: Acorn.Statement[],
    varEnv: EnvRecord
  ): void {
    const visitStmt = (stmt: Acorn.Statement | Acorn.VariableDeclaration | null | undefined) => {
      if (!stmt) return;
      switch (stmt.type) {
        case 'VariableDeclaration':
          if (stmt.kind === 'var') {
            for (const decl of stmt.declarations) {
              if (decl.id.type !== 'Identifier') {
                throw new UnsupportedSyntaxException(
                  decl.id.type,
                  'Destructuring declarations are not yet supported in the stepper.',
                  getLine(decl)
                );
              }
              if (!varEnv.bindings.has(decl.id.name)) {
                varEnv.bindings.set(decl.id.name, {
                  kind: 'var',
                  value: { type: 'undefined' },
                  mutatedInStep: true,
                });
              }
            }
          }
          break;
        case 'BlockStatement':
          for (const inner of stmt.body) visitStmt(inner);
          break;
        case 'IfStatement':
          visitStmt(stmt.consequent);
          visitStmt(stmt.alternate);
          break;
        case 'ForStatement':
          if (stmt.init?.type === 'VariableDeclaration') {
            visitStmt(stmt.init);
          }
          visitStmt(stmt.body);
          break;
        case 'WhileStatement':
          visitStmt(stmt.body);
          break;
        case 'TryStatement':
          visitStmt(stmt.block);
          if (stmt.handler) visitStmt(stmt.handler.body);
          if (stmt.finalizer) visitStmt(stmt.finalizer);
          break;
      }
    };

    for (const s of statements) {
      visitStmt(s);
    }
  }

  private hoistScopeDeclarations(
    statements: Acorn.Statement[],
    scopeEnv: EnvRecord
  ): void {
    const varEnv = this.getNearestVariableEnv(scopeEnv);
    if (scopeEnv.id === varEnv.id) {
      this.hoistVarNamesInStatements(statements, varEnv);
    }

    for (const stmt of statements) {
      if (stmt.type === 'FunctionDeclaration' && stmt.id) {
        const fnVal = this.allocFunction(stmt.id.name, stmt, scopeEnv.id);
        scopeEnv.bindings.set(stmt.id.name, {
          kind: 'function',
          value: fnVal,
          mutatedInStep: true,
        });
      } else if (
        stmt.type === 'VariableDeclaration' &&
        (stmt.kind === 'let' || stmt.kind === 'const')
      ) {
        for (const decl of stmt.declarations) {
          if (decl.id.type !== 'Identifier') {
            throw new UnsupportedSyntaxException(
              decl.id.type,
              'Destructuring declarations are not yet supported in the stepper.',
              getLine(decl)
            );
          }
          const existing = scopeEnv.bindings.get(decl.id.name);
          if (existing && existing.kind !== 'param') {
            throw new JsRuntimeException(
              'SyntaxError',
              `Identifier '${decl.id.name}' has already been declared`,
              getLine(decl)
            );
          }
          scopeEnv.bindings.set(decl.id.name, {
            kind: stmt.kind,
            value: { type: 'uninitialized' },
            mutatedInStep: true,
          });
        }
      }
    }
  }

  private resolveBinding(
    name: string,
    line: number | null,
    allowUnbound = false
  ): { env: EnvRecord; binding: EnvBinding } | null {
    const path: string[] = [];
    let cursor = this.environments.get(this.activeEnvId);
    while (cursor) {
      path.push(cursor.id);
      const binding = cursor.bindings.get(name);
      if (binding) {
        this.lastLookupPath = path;
        this.lastResolvedEnvId = cursor.id;
        this.lastResolvedName = name;
        return { env: cursor, binding };
      }
      cursor = cursor.parentId
        ? this.environments.get(cursor.parentId)
        : undefined;
    }

    this.lastLookupPath = path;
    if (allowUnbound) {
      return null;
    }
    throw new JsRuntimeException('ReferenceError', `${name} is not defined`, line);
  }

  private readIdentifier(name: string, line: number | null): RuntimeVal {
    if (name === 'undefined') return { type: 'undefined' };
    if (name === 'NaN') return { type: 'number', value: NaN };
    if (name === 'Infinity') return { type: 'number', value: Infinity };

    const resolved = this.resolveBinding(name, line);
    if (!resolved) {
      throw new JsRuntimeException('ReferenceError', `${name} is not defined`, line);
    }
    if (resolved.binding.value.type === 'uninitialized') {
      throw new JsRuntimeException(
        'ReferenceError',
        `Cannot access '${name}' before initialization`,
        line
      );
    }
    return resolved.binding.value;
  }

  private assignIdentifier(
    name: string,
    nextVal: RuntimeVal,
    line: number | null
  ): void {
    const resolved = this.resolveBinding(name, line);
    if (!resolved) {
      throw new JsRuntimeException('ReferenceError', `${name} is not defined`, line);
    }
    if (resolved.binding.value.type === 'uninitialized') {
      throw new JsRuntimeException(
        'ReferenceError',
        `Cannot access '${name}' before initialization`,
        line
      );
    }
    if (resolved.binding.kind === 'const') {
      throw new JsRuntimeException(
        'TypeError',
        'Assignment to constant variable.',
        line
      );
    }
    resolved.binding.value = nextVal;
    resolved.binding.mutatedInStep = true;
  }

  private executeStatement(
    stmt: Acorn.Statement
  ): ReturnSignal | BreakSignal | ContinueSignal | void {
    switch (stmt.type) {
      case 'EmptyStatement':
        return;

      case 'FunctionDeclaration':
        return;

      case 'VariableDeclaration': {
        if (
          stmt.kind !== 'var' &&
          stmt.kind !== 'let' &&
          stmt.kind !== 'const'
        ) {
          throw new UnsupportedSyntaxException(
            stmt.kind,
            `Declaration kind '${stmt.kind}' is not supported in the Week 1 stepper.`,
            getLine(stmt)
          );
        }
        for (const decl of stmt.declarations) {
          if (decl.id.type !== 'Identifier') {
            throw new UnsupportedSyntaxException(
              decl.id.type,
              'Destructuring declarations are not yet supported in the stepper.',
              getLine(decl)
            );
          }
          const name = decl.id.name;
          const line = getLine(decl);
          let val: RuntimeVal = { type: 'undefined' };
          if (decl.init) {
            val = this.evaluateExpression(decl.init);
          } else if (stmt.kind === 'const') {
            throw new JsRuntimeException(
              'SyntaxError',
              'Missing initializer in const declaration',
              line
            );
          }

          if (stmt.kind === 'var') {
            const varEnv = this.getNearestVariableEnv(
              this.environments.get(this.activeEnvId)!
            );
            const binding = varEnv.bindings.get(name);
            if (decl.init || !binding) {
              varEnv.bindings.set(name, {
                kind: 'var',
                value: val,
                mutatedInStep: true,
              });
            }
          } else {
            const curEnv = this.environments.get(this.activeEnvId)!;
            const existing = curEnv.bindings.get(name);
            if (existing) {
              existing.value = val;
              existing.mutatedInStep = true;
            } else {
              curEnv.bindings.set(name, {
                kind: stmt.kind,
                value: val,
                mutatedInStep: true,
              });
            }
          }

          const initText = decl.init
            ? `Initialize ${stmt.kind} ${name}`
            : `Declare ${stmt.kind} ${name} as undefined`;
          this.emitStep('execution', line, getColumn(decl), initText);
        }
        return;
      }

      case 'ExpressionStatement': {
        const line = getLine(stmt);
        const col = getColumn(stmt);

        const isBuiltInCall =
          stmt.expression.type === 'CallExpression' &&
          ((stmt.expression.callee.type === 'Identifier' &&
            stmt.expression.callee.name === 'structuredClone') ||
            (stmt.expression.callee.type === 'MemberExpression' &&
              stmt.expression.callee.object.type === 'Identifier' &&
              (stmt.expression.callee.object.name === 'console' ||
                stmt.expression.callee.object.name === 'Object')));

        if (stmt.expression.type === 'CallExpression' && !isBuiltInCall) {
          this.emitStep(
            'execution',
            line,
            col,
            `Invoke call at line ${line ?? '?'}`
          );
        }

        const stepCountAtEvalStart = this.stepCounter;
        this.evaluateExpression(stmt.expression);

        // If inner function calls already emitted steps, avoid duplicate post-return noise
        if (this.stepCounter === stepCountAtEvalStart) {
          const isConsole =
            stmt.expression.type === 'CallExpression' &&
            stmt.expression.callee.type === 'MemberExpression' &&
            stmt.expression.callee.object.type === 'Identifier' &&
            stmt.expression.callee.object.name === 'console';
          const lastLog = this.consoleOutput[this.consoleOutput.length - 1];
          const desc =
            isConsole && lastLog
              ? `console.${lastLog.type}(...) → ${lastLog.text}`
              : stmt.expression.type === 'AssignmentExpression'
                ? `Assign / mutate at line ${line ?? '?'}`
                : `Execute statement at line ${line ?? '?'}`;
          this.emitStep('execution', line, col, desc);
        }
        return;
      }

      case 'BlockStatement': {
        return this.executeBlock(stmt.body, `Block (L${getLine(stmt) ?? '?'})`, getLine(stmt));
      }

      case 'IfStatement': {
        const testVal = this.evaluateExpression(stmt.test);
        const passed = isTruthy(testVal);
        this.emitStep(
          'execution',
          getLine(stmt.test),
          getColumn(stmt.test),
          `Evaluate condition -> ${passed ? 'true' : 'false'}`
        );
        if (passed) {
          return this.executeStatement(stmt.consequent);
        }
        if (stmt.alternate) {
          return this.executeStatement(stmt.alternate);
        }
        return;
      }

      case 'ForStatement': {
        const outerEnvId = this.activeEnvId;
        const loopHeadEnv = this.createEnv(
          `Loop Scope (L${getLine(stmt) ?? '?'})`,
          'block',
          outerEnvId
        );
        this.activeEnvId = loopHeadEnv.id;

        try {
          if (stmt.init) {
            if (stmt.init.type === 'VariableDeclaration') {
              this.hoistScopeDeclarations(
                [stmt.init as unknown as Acorn.Statement],
                loopHeadEnv
              );
              this.executeStatement(stmt.init as unknown as Acorn.Statement);
            } else {
              this.evaluateExpression(stmt.init);
              this.emitStep(
                'execution',
                getLine(stmt.init),
                getColumn(stmt.init),
                'Initialize for-loop counter'
              );
            }
          }

          while (true) {
            if (stmt.test) {
              const cond = this.evaluateExpression(stmt.test);
              const passed = isTruthy(cond);
              this.emitStep(
                'execution',
                getLine(stmt.test),
                getColumn(stmt.test),
                `Loop condition -> ${passed ? 'true' : 'false'}`
              );
              if (!passed) break;
            }

            // Per-iteration block environment copying let bindings so closures capture iteration value
            const iterEnv = this.createEnv(
              `Loop Iter (L${getLine(stmt) ?? '?'})`,
              'block',
              loopHeadEnv.id
            );
            for (const [k, b] of loopHeadEnv.bindings.entries()) {
              if (b.kind === 'let' || b.kind === 'const') {
                iterEnv.bindings.set(k, { kind: b.kind, value: b.value });
              }
            }

            const prevEnv = this.activeEnvId;
            this.activeEnvId = iterEnv.id;
            let signal: ReturnSignal | BreakSignal | ContinueSignal | void =
              undefined;
            try {
              if (stmt.body.type === 'BlockStatement') {
                this.hoistScopeDeclarations(stmt.body.body, iterEnv);
                for (const bodyStmt of stmt.body.body) {
                  signal = this.executeStatement(bodyStmt);
                  if (signal) break;
                }
              } else {
                signal = this.executeStatement(stmt.body);
              }
            } finally {
              // Sync modified non-const iteration bindings back to loopHeadEnv
              for (const [k, b] of iterEnv.bindings.entries()) {
                const headBinding = loopHeadEnv.bindings.get(k);
                if (headBinding && headBinding.kind === 'let') {
                  headBinding.value = b.value;
                }
              }
              this.activeEnvId = prevEnv;
            }

            if (signal instanceof ReturnSignal) return signal;
            if (signal instanceof BreakSignal) break;

            if (stmt.update) {
              this.evaluateExpression(stmt.update);
              this.emitStep(
                'execution',
                getLine(stmt.update),
                getColumn(stmt.update),
                'Update loop counter'
              );
            }
          }
        } finally {
          this.activeEnvId = outerEnvId;
        }
        return;
      }

      case 'WhileStatement': {
        while (true) {
          const cond = this.evaluateExpression(stmt.test);
          const passed = isTruthy(cond);
          this.emitStep(
            'execution',
            getLine(stmt.test),
            getColumn(stmt.test),
            `While condition -> ${passed ? 'true' : 'false'}`
          );
          if (!passed) break;
          const signal = this.executeStatement(stmt.body);
          if (signal instanceof ReturnSignal) return signal;
          if (signal instanceof BreakSignal) break;
        }
        return;
      }

      case 'BreakStatement':
        return new BreakSignal();

      case 'ContinueStatement':
        return new ContinueSignal();

      case 'ReturnStatement': {
        const val: RuntimeVal = stmt.argument
          ? this.evaluateExpression(stmt.argument)
          : { type: 'undefined' };
        return new ReturnSignal(val);
      }

      case 'ThrowStatement': {
        const val = this.evaluateExpression(stmt.argument);
        throw new JsRuntimeException(
          'Error',
          toJsString(val, this.heap),
          getLine(stmt)
        );
      }

      case 'TryStatement': {
        try {
          const res = this.executeBlock(
            stmt.block.body,
            `Try Block (L${getLine(stmt.block) ?? '?'})`,
            getLine(stmt.block)
          );
          if (res) return res;
        } catch (err) {
          if (
            stmt.handler &&
            err instanceof JsRuntimeException
          ) {
            const outerEnvId = this.activeEnvId;
            const catchEnv = this.createEnv(
              `Catch (L${getLine(stmt.handler) ?? '?'})`,
              'block',
              outerEnvId
            );
            if (stmt.handler.param) {
              if (stmt.handler.param.type !== 'Identifier') {
                throw new UnsupportedSyntaxException(
                  stmt.handler.param.type,
                  'Destructured catch parameters are not supported.',
                  getLine(stmt.handler)
                );
              }
              const errObj = this.allocObject(
                [
                  ['name', { type: 'string', value: err.errorName }],
                  ['message', { type: 'string', value: err.message }],
                ],
                err.errorName
              );
              catchEnv.bindings.set(stmt.handler.param.name, {
                kind: 'let',
                value: errObj,
                mutatedInStep: true,
              });
            }
            this.activeEnvId = catchEnv.id;
            this.emitStep(
              'execution',
              getLine(stmt.handler),
              getColumn(stmt.handler),
              `Caught ${err.message}`
            );
            try {
              this.hoistScopeDeclarations(stmt.handler.body.body, catchEnv);
              for (const s of stmt.handler.body.body) {
                const sig = this.executeStatement(s);
                if (sig) return sig;
              }
            } finally {
              this.activeEnvId = outerEnvId;
            }
          } else {
            throw err;
          }
        } finally {
          if (stmt.finalizer) {
            this.executeBlock(
              stmt.finalizer.body,
              `Finally (L${getLine(stmt.finalizer) ?? '?'})`,
              getLine(stmt.finalizer)
            );
          }
        }
        return;
      }

      default:
        throw new UnsupportedSyntaxException(
          stmt.type,
          `Statement type '${stmt.type}' is not supported in the Week 1 synchronous stepper.`,
          getLine(stmt)
        );
    }
  }

  private executeBlock(
    statements: Acorn.Statement[],
    label: string,
    line: number | null
  ): ReturnSignal | BreakSignal | ContinueSignal | void {
    const outerEnvId = this.activeEnvId;
    const blockEnv = this.createEnv(label, 'block', outerEnvId);
    this.activeEnvId = blockEnv.id;
    try {
      this.hoistScopeDeclarations(statements, blockEnv);
      if (blockEnv.bindings.size > 0) {
        this.emitStep(
          'creation',
          line,
          0,
          `Enter ${label}: allocate block lexical bindings`
        );
      }
      for (const stmt of statements) {
        const signal = this.executeStatement(stmt);
        if (signal) return signal;
      }
      return;
    } finally {
      this.activeEnvId = outerEnvId;
    }
  }

  private evaluateExpression(
    expr: Acorn.Expression | Acorn.PrivateIdentifier | Acorn.Super
  ): RuntimeVal {
    switch (expr.type) {
      case 'Literal': {
        if (expr.value === null) return { type: 'null' };
        if (typeof expr.value === 'boolean') {
          return { type: 'boolean', value: expr.value };
        }
        if (typeof expr.value === 'number') {
          return { type: 'number', value: expr.value };
        }
        if (typeof expr.value === 'string') {
          return { type: 'string', value: expr.value };
        }
        return { type: 'string', value: String(expr.value) };
      }

      case 'TemplateLiteral': {
        let out = '';
        for (let i = 0; i < expr.quasis.length; i += 1) {
          out += expr.quasis[i].value.cooked ?? '';
          if (i < expr.expressions.length) {
            const val = this.evaluateExpression(expr.expressions[i]);
            out += toJsString(val, this.heap);
          }
        }
        return { type: 'string', value: out };
      }

      case 'Identifier':
        return this.readIdentifier(expr.name, getLine(expr));

      case 'FunctionExpression':
        return this.allocFunction(
          expr.id?.name ?? 'anonymous',
          expr,
          this.activeEnvId
        );

      case 'ArrowFunctionExpression':
        return this.allocFunction('arrow', expr, this.activeEnvId);

      case 'ObjectExpression': {
        const props = new Map<string, RuntimeVal>();
        for (const prop of expr.properties) {
          if (prop.type === 'SpreadElement') {
            const spreadVal = this.evaluateExpression(prop.argument);
            if (spreadVal.type === 'ref') {
              const target = this.heap.get(spreadVal.heapId);
              if (target?.kind === 'object') {
                for (const [k, v] of target.properties.entries()) {
                  props.set(k, v);
                }
              } else if (target?.kind === 'array') {
                target.elements.forEach((v, idx) => {
                  props.set(String(idx), v);
                });
              }
            }
            continue;
          }
          let key = '';
          if (!prop.computed && prop.key.type === 'Identifier') {
            key = prop.key.name;
          } else if (prop.key.type === 'Literal') {
            key = String(prop.key.value);
          } else {
            key = toJsString(this.evaluateExpression(prop.key), this.heap);
          }
          const value = this.evaluateExpression(prop.value);
          props.set(key, value);
        }
        return this.allocObject(Array.from(props.entries()), 'Object');
      }

      case 'ArrayExpression': {
        const items: RuntimeVal[] = [];
        for (const el of expr.elements) {
          if (!el) {
            items.push({ type: 'undefined' });
          } else if (el.type === 'SpreadElement') {
            const spreadVal = this.evaluateExpression(el.argument);
            if (spreadVal.type === 'ref') {
              const target = this.heap.get(spreadVal.heapId);
              if (target?.kind === 'array') {
                items.push(...target.elements);
              }
            }
          } else {
            items.push(this.evaluateExpression(el));
          }
        }
        return this.allocArray(items, 'Array');
      }

      case 'MemberExpression': {
        const objVal = this.evaluateExpression(expr.object);
        const propKey = this.resolvePropertyKey(expr);
        return this.readProperty(objVal, propKey, getLine(expr));
      }

      case 'AssignmentExpression': {
        const line = getLine(expr);
        if (expr.left.type === 'Identifier') {
          const name = expr.left.name;
          let nextVal: RuntimeVal;
          if (expr.operator === '=') {
            nextVal = this.evaluateExpression(expr.right);
          } else {
            const prev = this.readIdentifier(name, line);
            const rhs = this.evaluateExpression(expr.right);
            nextVal = this.applyCompoundOp(expr.operator, prev, rhs);
          }
          this.assignIdentifier(name, nextVal, line);
          return nextVal;
        }

        if (expr.left.type === 'MemberExpression') {
          const targetObj = this.evaluateExpression(expr.left.object);
          const key = this.resolvePropertyKey(expr.left);
          let nextVal: RuntimeVal;
          if (expr.operator === '=') {
            nextVal = this.evaluateExpression(expr.right);
          } else {
            const prev = this.readProperty(targetObj, key, line);
            const rhs = this.evaluateExpression(expr.right);
            nextVal = this.applyCompoundOp(expr.operator, prev, rhs);
          }
          this.writeProperty(targetObj, key, nextVal, line);
          return nextVal;
        }

        throw new UnsupportedSyntaxException(
          expr.left.type,
          'Unsupported assignment target.',
          line
        );
      }

      case 'UpdateExpression': {
        const line = getLine(expr);
        const delta = expr.operator === '++' ? 1 : -1;
        if (expr.argument.type === 'Identifier') {
          const prev = this.readIdentifier(expr.argument.name, line);
          const num = toJsNumber(prev, this.heap);
          const nextVal: RuntimeVal = { type: 'number', value: num + delta };
          this.assignIdentifier(expr.argument.name, nextVal, line);
          return expr.prefix ? nextVal : { type: 'number', value: num };
        }
        if (expr.argument.type === 'MemberExpression') {
          const targetObj = this.evaluateExpression(expr.argument.object);
          const key = this.resolvePropertyKey(expr.argument);
          const prev = this.readProperty(targetObj, key, line);
          const num = toJsNumber(prev, this.heap);
          const nextVal: RuntimeVal = { type: 'number', value: num + delta };
          this.writeProperty(targetObj, key, nextVal, line);
          return expr.prefix ? nextVal : { type: 'number', value: num };
        }
        throw new UnsupportedSyntaxException(
          expr.argument.type,
          'Unsupported update expression target.',
          line
        );
      }

      case 'UnaryExpression': {
        const line = getLine(expr);
        if (expr.operator === 'typeof') {
          if (expr.argument.type === 'Identifier') {
            const res = this.resolveBinding(expr.argument.name, line, true);
            if (!res) return { type: 'string', value: 'undefined' };
            if (res.binding.value.type === 'uninitialized') {
              throw new JsRuntimeException(
                'ReferenceError',
                `Cannot access '${expr.argument.name}' before initialization`,
                line
              );
            }
            return { type: 'string', value: this.typeOfVal(res.binding.value) };
          }
          const v = this.evaluateExpression(expr.argument);
          return { type: 'string', value: this.typeOfVal(v) };
        }

        const arg = this.evaluateExpression(expr.argument);
        switch (expr.operator) {
          case '!':
            return { type: 'boolean', value: !isTruthy(arg) };
          case '-':
            return { type: 'number', value: -toJsNumber(arg, this.heap) };
          case '+':
            return { type: 'number', value: toJsNumber(arg, this.heap) };
          case 'void':
            return { type: 'undefined' };
          default:
            throw new UnsupportedSyntaxException(
              expr.operator,
              `Unary operator '${expr.operator}' is not supported.`,
              line
            );
        }
      }

      case 'BinaryExpression': {
        const left = this.evaluateExpression(expr.left);
        const right = this.evaluateExpression(expr.right);
        switch (expr.operator) {
          case '+':
            if (left.type === 'string' || right.type === 'string') {
              return {
                type: 'string',
                value: toJsString(left, this.heap) + toJsString(right, this.heap),
              };
            }
            return {
              type: 'number',
              value: toJsNumber(left, this.heap) + toJsNumber(right, this.heap),
            };
          case '-':
            return {
              type: 'number',
              value: toJsNumber(left, this.heap) - toJsNumber(right, this.heap),
            };
          case '*':
            return {
              type: 'number',
              value: toJsNumber(left, this.heap) * toJsNumber(right, this.heap),
            };
          case '/':
            return {
              type: 'number',
              value: toJsNumber(left, this.heap) / toJsNumber(right, this.heap),
            };
          case '%':
            return {
              type: 'number',
              value: toJsNumber(left, this.heap) % toJsNumber(right, this.heap),
            };
          case '===':
            return { type: 'boolean', value: strictEquals(left, right) };
          case '!==':
            return { type: 'boolean', value: !strictEquals(left, right) };
          case '==':
            return { type: 'boolean', value: looseEquals(left, right, this.heap) };
          case '!=':
            return { type: 'boolean', value: !looseEquals(left, right, this.heap) };
          case '<':
            return {
              type: 'boolean',
              value: toJsNumber(left, this.heap) < toJsNumber(right, this.heap),
            };
          case '<=':
            return {
              type: 'boolean',
              value: toJsNumber(left, this.heap) <= toJsNumber(right, this.heap),
            };
          case '>':
            return {
              type: 'boolean',
              value: toJsNumber(left, this.heap) > toJsNumber(right, this.heap),
            };
          case '>=':
            return {
              type: 'boolean',
              value: toJsNumber(left, this.heap) >= toJsNumber(right, this.heap),
            };
          default:
            throw new UnsupportedSyntaxException(
              expr.operator,
              `Binary operator '${expr.operator}' is not supported.`,
              getLine(expr)
            );
        }
      }

      case 'LogicalExpression': {
        const left = this.evaluateExpression(expr.left);
        if (expr.operator === '&&') {
          return isTruthy(left) ? this.evaluateExpression(expr.right) : left;
        }
        if (expr.operator === '||') {
          return isTruthy(left) ? left : this.evaluateExpression(expr.right);
        }
        if (expr.operator === '??') {
          return left.type === 'null' || left.type === 'undefined'
            ? this.evaluateExpression(expr.right)
            : left;
        }
        return left;
      }

      case 'ConditionalExpression': {
        const test = this.evaluateExpression(expr.test);
        return isTruthy(test)
          ? this.evaluateExpression(expr.consequent)
          : this.evaluateExpression(expr.alternate);
      }

      case 'CallExpression':
        return this.evaluateCall(expr);

      default:
        throw new UnsupportedSyntaxException(
          expr.type,
          `Expression type '${expr.type}' is not supported in the Week 1 stepper.`,
          getLine(expr)
        );
    }
  }

  private typeOfVal(val: RuntimeVal): string {
    switch (val.type) {
      case 'undefined':
        return 'undefined';
      case 'null':
        return 'object';
      case 'boolean':
        return 'boolean';
      case 'number':
        return 'number';
      case 'string':
        return 'string';
      case 'ref': {
        const rec = this.heap.get(val.heapId);
        return rec?.kind === 'function' ? 'function' : 'object';
      }
      case 'uninitialized':
        return 'undefined';
    }
  }

  private applyCompoundOp(
    op: string,
    left: RuntimeVal,
    right: RuntimeVal
  ): RuntimeVal {
    if (op === '+=' && (left.type === 'string' || right.type === 'string')) {
      return {
        type: 'string',
        value: toJsString(left, this.heap) + toJsString(right, this.heap),
      };
    }
    const l = toJsNumber(left, this.heap);
    const r = toJsNumber(right, this.heap);
    switch (op) {
      case '+=':
        return { type: 'number', value: l + r };
      case '-=':
        return { type: 'number', value: l - r };
      case '*=':
        return { type: 'number', value: l * r };
      case '/=':
        return { type: 'number', value: l / r };
      default:
        return right;
    }
  }

  private resolvePropertyKey(expr: Acorn.MemberExpression): string {
    if (!expr.computed && expr.property.type === 'Identifier') {
      return expr.property.name;
    }
    const val = this.evaluateExpression(expr.property);
    return toJsString(val, this.heap);
  }

  private readProperty(
    target: RuntimeVal,
    key: string,
    line: number | null
  ): RuntimeVal {
    if (target.type === 'undefined' || target.type === 'null') {
      throw new JsRuntimeException(
        'TypeError',
        `Cannot read properties of ${target.type} (reading '${key}')`,
        line
      );
    }
    if (target.type === 'string') {
      if (key === 'length') return { type: 'number', value: target.value.length };
      const idx = Number(key);
      if (Number.isInteger(idx) && idx >= 0 && idx < target.value.length) {
        return { type: 'string', value: target.value[idx] };
      }
      return { type: 'undefined' };
    }
    if (target.type !== 'ref') return { type: 'undefined' };

    const rec = this.heap.get(target.heapId);
    if (!rec) return { type: 'undefined' };
    if (rec.kind === 'object') {
      return rec.properties.get(key) ?? { type: 'undefined' };
    }
    if (rec.kind === 'array') {
      if (key === 'length') return { type: 'number', value: rec.elements.length };
      const idx = Number(key);
      if (Number.isInteger(idx) && idx >= 0 && idx < rec.elements.length) {
        return rec.elements[idx];
      }
      return { type: 'undefined' };
    }
    if (rec.kind === 'function' && key === 'name') {
      return { type: 'string', value: rec.name };
    }
    return { type: 'undefined' };
  }

  private writeProperty(
    target: RuntimeVal,
    key: string,
    value: RuntimeVal,
    line: number | null
  ): void {
    if (target.type === 'undefined' || target.type === 'null') {
      throw new JsRuntimeException(
        'TypeError',
        `Cannot set properties of ${target.type} (setting '${key}')`,
        line
      );
    }
    if (target.type !== 'ref') return;
    const rec = this.heap.get(target.heapId);
    if (!rec) return;
    if (rec.kind === 'object') {
      rec.properties.set(key, value);
      rec.mutatedProps.add(key);
      rec.mutatedInStep = true;
    } else if (rec.kind === 'array') {
      const idx = Number(key);
      if (Number.isInteger(idx) && idx >= 0) {
        while (rec.elements.length < idx) {
          rec.elements.push({ type: 'undefined' });
        }
        rec.elements[idx] = value;
        rec.mutatedIndices.add(key);
        rec.mutatedInStep = true;
      }
    }
  }

  private evaluateCall(expr: Acorn.CallExpression): RuntimeVal {
    const line = getLine(expr);

    // Built-in console.*, Object.*, structuredClone, Array methods
    if (expr.callee.type === 'MemberExpression') {
      const propKey = this.resolvePropertyKey(expr.callee);

      if (
        expr.callee.object.type === 'Identifier' &&
        expr.callee.object.name === 'console' &&
        (propKey === 'log' || propKey === 'warn' || propKey === 'error')
      ) {
        const args = expr.arguments.map((a) =>
          a.type === 'SpreadElement'
            ? this.evaluateExpression(a.argument)
            : this.evaluateExpression(a)
        );
        const text = args
          .map((arg) => formatConsoleArg(arg, this.heap))
          .join(' ');
        this.consoleOutput.push({
          id: `log_${this.consoleOutput.length + 1}`,
          type: propKey,
          text,
          stepIndex: this.stepCounter,
          line,
        });
        return { type: 'undefined' };
      }

      if (
        expr.callee.object.type === 'Identifier' &&
        expr.callee.object.name === 'Object'
      ) {
        const args = expr.arguments.map((a) => this.evaluateExpression(a as Acorn.Expression));
        if (propKey === 'assign') {
          return this.handleObjectAssign(args, line);
        }
        if (propKey === 'keys' || propKey === 'values') {
          const src = args[0];
          if (src?.type === 'ref') {
            const rec = this.heap.get(src.heapId);
            if (rec?.kind === 'object') {
              const vals: RuntimeVal[] =
                propKey === 'keys'
                  ? Array.from(rec.properties.keys()).map((k) => ({
                      type: 'string',
                      value: k,
                    }))
                  : Array.from(rec.properties.values());
              return this.allocArray(vals);
            }
          }
          return this.allocArray([]);
        }
      }

      // Instance methods on arrays / strings
      const receiver = this.evaluateExpression(expr.callee.object);
      const args = expr.arguments.map((a) =>
        this.evaluateExpression(a as Acorn.Expression)
      );

      if (receiver.type === 'ref') {
        const rec = this.heap.get(receiver.heapId);
        if (rec?.kind === 'array') {
          const numericIndex = Number(propKey);
          if (
            propKey !== '' &&
            Number.isInteger(numericIndex) &&
            numericIndex >= 0
          ) {
            const elementVal = rec.elements[numericIndex] ?? { type: 'undefined' };
            return this.invokeFunctionValue(elementVal, args, line);
          }
          return this.handleArrayMethod(rec, propKey, args, line);
        }
        if (rec?.kind === 'object') {
          const methodVal = rec.properties.get(propKey);
          if (methodVal?.type === 'ref') {
            return this.invokeFunctionValue(methodVal, args, line);
          }
        }
      }

      if (receiver.type === 'string') {
        if (propKey === 'toUpperCase') {
          return { type: 'string', value: receiver.value.toUpperCase() };
        }
        if (propKey === 'toLowerCase') {
          return { type: 'string', value: receiver.value.toLowerCase() };
        }
        if (propKey === 'trim') {
          return { type: 'string', value: receiver.value.trim() };
        }
      }

      throw new JsRuntimeException(
        'TypeError',
        `Cannot call method '${propKey}' on value`,
        line
      );
    }

    if (
      expr.callee.type === 'Identifier' &&
      expr.callee.name === 'structuredClone'
    ) {
      const arg = expr.arguments[0]
        ? this.evaluateExpression(expr.arguments[0] as Acorn.Expression)
        : ({ type: 'undefined' } as RuntimeVal);
      return this.structuredCloneVal(arg, line, new Map());
    }

    const calleeVal = this.evaluateExpression(expr.callee);
    const args: RuntimeVal[] = [];
    for (const arg of expr.arguments) {
      if (arg.type === 'SpreadElement') {
        const spread = this.evaluateExpression(arg.argument);
        if (spread.type === 'ref') {
          const rec = this.heap.get(spread.heapId);
          if (rec?.kind === 'array') args.push(...rec.elements);
        }
      } else {
        args.push(this.evaluateExpression(arg));
      }
    }

    return this.invokeFunctionValue(calleeVal, args, line);
  }

  private handleObjectAssign(
    args: RuntimeVal[],
    line: number | null
  ): RuntimeVal {
    const target = args[0];
    if (!target || target.type === 'null' || target.type === 'undefined') {
      throw new JsRuntimeException(
        'TypeError',
        'Cannot convert undefined or null to object',
        line
      );
    }
    if (target.type !== 'ref') return target;
    const targetRec = this.heap.get(target.heapId);
    if (!targetRec || targetRec.kind !== 'object') return target;

    for (let i = 1; i < args.length; i += 1) {
      const src = args[i];
      if (src.type !== 'ref') continue;
      const srcRec = this.heap.get(src.heapId);
      if (srcRec?.kind === 'object') {
        for (const [k, v] of srcRec.properties.entries()) {
          targetRec.properties.set(k, v);
          targetRec.mutatedProps.add(k);
          targetRec.mutatedInStep = true;
        }
      }
    }
    return target;
  }

  private structuredCloneVal(
    val: RuntimeVal,
    line: number | null,
    clonedMap: Map<string, RuntimeVal>
  ): RuntimeVal {
    if (val.type !== 'ref') return val;
    const existing = clonedMap.get(val.heapId);
    if (existing) return existing;

    const rec = this.heap.get(val.heapId);
    if (!rec) return val;
    if (rec.kind === 'function') {
      throw new JsRuntimeException(
        'DataCloneError',
        'Failed to execute structuredClone: Function object could not be cloned.',
        line
      );
    }
    if (rec.kind === 'object') {
      const placeholder = this.allocObject([], 'Object (Clone)');
      clonedMap.set(val.heapId, placeholder);
      const cloneRec = this.heap.get(
        (placeholder as { type: 'ref'; heapId: string }).heapId
      );
      if (cloneRec?.kind === 'object') {
        for (const [k, v] of rec.properties.entries()) {
          cloneRec.properties.set(k, this.structuredCloneVal(v, line, clonedMap));
        }
      }
      return placeholder;
    }

    const arrPlaceholder = this.allocArray([], 'Array (Clone)');
    clonedMap.set(val.heapId, arrPlaceholder);
    const arrCloneRec = this.heap.get(
      (arrPlaceholder as { type: 'ref'; heapId: string }).heapId
    );
    if (arrCloneRec?.kind === 'array') {
      for (const el of rec.elements) {
        arrCloneRec.elements.push(this.structuredCloneVal(el, line, clonedMap));
      }
    }
    return arrPlaceholder;
  }

  private handleArrayMethod(
    rec: Extract<HeapRecord, { kind: 'array' }>,
    method: string,
    args: RuntimeVal[],
    line: number | null
  ): RuntimeVal {
    switch (method) {
      case 'push': {
        for (const item of args) {
          const idx = String(rec.elements.length);
          rec.elements.push(item);
          rec.mutatedIndices.add(idx);
        }
        rec.mutatedInStep = true;
        return { type: 'number', value: rec.elements.length };
      }
      case 'pop': {
        if (rec.elements.length === 0) return { type: 'undefined' };
        const popped = rec.elements.pop() ?? { type: 'undefined' };
        rec.mutatedInStep = true;
        return popped;
      }
      case 'slice': {
        const start = args[0] ? Math.trunc(toJsNumber(args[0], this.heap)) : 0;
        const end = args[1]
          ? Math.trunc(toJsNumber(args[1], this.heap))
          : rec.elements.length;
        return this.allocArray(rec.elements.slice(start, end));
      }
      case 'join': {
        const sep = args[0] ? toJsString(args[0], this.heap) : ',';
        return {
          type: 'string',
          value: rec.elements.map((e) => toJsString(e, this.heap)).join(sep),
        };
      }
      case 'includes': {
        const target = args[0] ?? { type: 'undefined' };
        return {
          type: 'boolean',
          value: rec.elements.some((el) => strictEquals(el, target)),
        };
      }
      case 'map': {
        const cb = args[0];
        const out: RuntimeVal[] = [];
        for (let i = 0; i < rec.elements.length; i += 1) {
          out.push(
            this.invokeFunctionValue(
              cb,
              [rec.elements[i], { type: 'number', value: i }, { type: 'ref', heapId: rec.id }],
              line
            )
          );
        }
        return this.allocArray(out);
      }
      case 'filter': {
        const cb = args[0];
        const out: RuntimeVal[] = [];
        for (let i = 0; i < rec.elements.length; i += 1) {
          const keep = this.invokeFunctionValue(
            cb,
            [rec.elements[i], { type: 'number', value: i }, { type: 'ref', heapId: rec.id }],
            line
          );
          if (isTruthy(keep)) out.push(rec.elements[i]);
        }
        return this.allocArray(out);
      }
      case 'forEach': {
        const cb = args[0];
        for (let i = 0; i < rec.elements.length; i += 1) {
          this.invokeFunctionValue(
            cb,
            [rec.elements[i], { type: 'number', value: i }, { type: 'ref', heapId: rec.id }],
            line
          );
        }
        return { type: 'undefined' };
      }
      case 'find': {
        const cb = args[0];
        for (let i = 0; i < rec.elements.length; i += 1) {
          const found = this.invokeFunctionValue(
            cb,
            [rec.elements[i], { type: 'number', value: i }, { type: 'ref', heapId: rec.id }],
            line
          );
          if (isTruthy(found)) return rec.elements[i];
        }
        return { type: 'undefined' };
      }
      case 'some': {
        const cb = args[0];
        for (let i = 0; i < rec.elements.length; i += 1) {
          const matched = this.invokeFunctionValue(
            cb,
            [rec.elements[i], { type: 'number', value: i }, { type: 'ref', heapId: rec.id }],
            line
          );
          if (isTruthy(matched)) return { type: 'boolean', value: true };
        }
        return { type: 'boolean', value: false };
      }
      case 'every': {
        const cb = args[0];
        for (let i = 0; i < rec.elements.length; i += 1) {
          const matched = this.invokeFunctionValue(
            cb,
            [rec.elements[i], { type: 'number', value: i }, { type: 'ref', heapId: rec.id }],
            line
          );
          if (!isTruthy(matched)) return { type: 'boolean', value: false };
        }
        return { type: 'boolean', value: true };
      }
      case 'reduce': {
        const cb = args[0];
        let acc = args.length > 1 ? args[1] : rec.elements[0];
        const startIndex = args.length > 1 ? 0 : 1;
        if (args.length <= 1 && rec.elements.length === 0) {
          throw new JsRuntimeException(
            'TypeError',
            'Reduce of empty array with no initial value',
            line
          );
        }
        for (let i = startIndex; i < rec.elements.length; i += 1) {
          acc = this.invokeFunctionValue(
            cb,
            [acc, rec.elements[i], { type: 'number', value: i }, { type: 'ref', heapId: rec.id }],
            line
          );
        }
        return acc;
      }
      default:
        throw new UnsupportedSyntaxException(
          `Array.${method}`,
          `Array method '.${method}()' is not implemented in the Week 1 stepper.`,
          line
        );
    }
  }

  private invokeFunctionValue(
    fnVal: RuntimeVal,
    args: RuntimeVal[],
    callSiteLine: number | null
  ): RuntimeVal {
    if (fnVal.type !== 'ref') {
      throw new JsRuntimeException(
        'TypeError',
        `${fnVal.type === 'undefined' ? 'undefined' : 'value'} is not a function`,
        callSiteLine
      );
    }
    const fnRec = this.heap.get(fnVal.heapId);
    if (!fnRec || fnRec.kind !== 'function') {
      throw new JsRuntimeException('TypeError', 'Target is not a function', callSiteLine);
    }

    const fnName = fnRec.name || 'anonymous';
    const fnEnv = this.createEnv(
      `${fnName}()`,
      'function',
      fnRec.closureEnvId
    );

    fnRec.node.params.forEach((param, index) => {
      if (param.type === 'Identifier') {
        fnEnv.bindings.set(param.name, {
          kind: 'param',
          value: args[index] ?? { type: 'undefined' },
          mutatedInStep: true,
        });
      } else if (
        param.type === 'AssignmentPattern' &&
        param.left.type === 'Identifier'
      ) {
        const provided = args[index];
        const finalVal =
          provided && provided.type !== 'undefined'
            ? provided
            : this.evaluateExpression(param.right);
        fnEnv.bindings.set(param.left.name, {
          kind: 'param',
          value: finalVal,
          mutatedInStep: true,
        });
      } else {
        throw new UnsupportedSyntaxException(
          param.type,
          'Only standard identifier and default parameters are supported in the stepper.',
          getLine(param)
        );
      }
    });

    const prevEnvId = this.activeEnvId;
    this.activeEnvId = fnEnv.id;
    this.callStack.push({
      id: `frame_${++this.frameCounter}`,
      name: `${fnName}()`,
      kind: 'function',
      environmentId: fnEnv.id,
      callSiteLine,
    });

    try {
      if (fnRec.node.body.type === 'BlockStatement') {
        this.hoistScopeDeclarations(fnRec.node.body.body, fnEnv);
        this.emitStep(
          'creation',
          getLine(fnRec.node),
          getColumn(fnRec.node),
          `Call ${fnName}(): push frame & run Memory Creation Phase`
        );

        let returnVal: RuntimeVal = { type: 'undefined' };
        for (const bodyStmt of fnRec.node.body.body) {
          if (bodyStmt.type === 'FunctionDeclaration') continue;
          const sig = this.executeStatement(bodyStmt);
          if (sig instanceof ReturnSignal) {
            returnVal = sig.value;
            break;
          }
        }

        this.callStack.pop();
        this.activeEnvId = prevEnvId;
        this.emitStep(
          'return',
          callSiteLine,
          null,
          `${fnName}() returned & popped from Call Stack`
        );
        return returnVal;
      } else {
        this.emitStep(
          'creation',
          getLine(fnRec.node),
          getColumn(fnRec.node),
          `Call ${fnName}(): push arrow frame`
        );
        const exprResult = this.evaluateExpression(fnRec.node.body);
        this.callStack.pop();
        this.activeEnvId = prevEnvId;
        this.emitStep(
          'return',
          callSiteLine,
          null,
          `${fnName}() returned & popped from Call Stack`
        );
        return exprResult;
      }
    } catch (err) {
      // Unwind frame cleanly on error before letting outer try/catch or top handler report it
      if (this.callStack[this.callStack.length - 1]?.environmentId === fnEnv.id) {
        this.callStack.pop();
      }
      this.activeEnvId = prevEnvId;
      throw err;
    }
  }
}

export function traceJavaScriptExecution(code: string): ExecutionTraceResult {
  const engine = new InterpreterEngine();
  return engine.execute(code);
}
