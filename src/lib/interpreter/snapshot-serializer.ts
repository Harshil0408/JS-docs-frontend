import type {
  CallStackFrameSnapshot,
  ConsoleEntry,
  ExecutionPhase,
  ExecutionStepSnapshot,
  HeapObjectSnapshot,
  HeapPropertyEntry,
  LexicalEnvironmentSnapshot,
  SerializedValue,
  VariableBinding,
} from '@/types/interpreter';
import type {
  EnvRecord,
  HeapRecord,
  InternalFrame,
  RuntimeVal,
} from '@/lib/interpreter/runtime-types';

export function formatRuntimeVal(
  val: RuntimeVal,
  heap: Map<string, HeapRecord>
): SerializedValue {
  switch (val.type) {
    case 'uninitialized':
      return {
        kind: 'uninitialized',
        display: '<uninitialized> (TDZ)',
      };
    case 'undefined':
      return {
        kind: 'undefined',
        display: 'undefined',
        primitiveType: 'undefined',
      };
    case 'null':
      return {
        kind: 'primitive',
        display: 'null',
        primitiveType: 'null',
      };
    case 'boolean':
      return {
        kind: 'primitive',
        display: String(val.value),
        primitiveType: 'boolean',
      };
    case 'number':
      return {
        kind: 'primitive',
        display: Object.is(val.value, -0) ? '-0' : String(val.value),
        primitiveType: 'number',
      };
    case 'string':
      return {
        kind: 'primitive',
        display: JSON.stringify(val.value),
        primitiveType: 'string',
      };
    case 'ref': {
      const target = heap.get(val.heapId);
      if (target?.kind === 'function') {
        return {
          kind: 'function',
          display: `ƒ ${target.name || 'anonymous'}() → ${val.heapId}`,
          heapId: val.heapId,
        };
      }
      const tag = target?.kind === 'array' ? 'Array' : 'Object';
      return {
        kind: 'reference',
        display: `${val.heapId} (${tag})`,
        heapId: val.heapId,
      };
    }
  }
}

export function formatConsoleArg(
  val: RuntimeVal,
  heap: Map<string, HeapRecord>,
  seen: Set<string> = new Set()
): string {
  switch (val.type) {
    case 'uninitialized':
      return '<uninitialized>';
    case 'undefined':
      return 'undefined';
    case 'null':
      return 'null';
    case 'boolean':
      return String(val.value);
    case 'number':
      return String(val.value);
    case 'string':
      return val.value;
    case 'ref': {
      const target = heap.get(val.heapId);
      if (!target) return val.heapId;
      if (target.kind === 'function') {
        return `[Function: ${target.name || 'anonymous'}]`;
      }
      if (seen.has(val.heapId)) {
        return '[Circular]';
      }
      const nextSeen = new Set(seen);
      nextSeen.add(val.heapId);

      if (target.kind === 'array') {
        const items = target.elements.map((el) =>
          el.type === 'string'
            ? JSON.stringify(el.value)
            : formatConsoleArg(el, heap, nextSeen)
        );
        return `[ ${items.join(', ')} ]`;
      }
      const entries = Array.from(target.properties.entries()).map(
        ([k, v]) =>
          `${k}: ${
            v.type === 'string'
              ? JSON.stringify(v.value)
              : formatConsoleArg(v, heap, nextSeen)
          }`
      );
      return entries.length === 0 ? '{}' : `{ ${entries.join(', ')} }`;
    }
  }
}

/**
 * Mark-and-Sweep reachability pass starting from Global + active Call Stack frames.
 * Also counts direct references pointing to each Heap object for UI inspection.
 */
function computeReachability(
  callStack: InternalFrame[],
  environments: Map<string, EnvRecord>,
  heap: Map<string, HeapRecord>
): {
  reachableHeapIds: Set<string>;
  activeEnvIds: Set<string>;
  refCounts: Map<string, number>;
} {
  const reachableHeapIds = new Set<string>();
  const activeEnvIds = new Set<string>();
  const refCounts = new Map<string, number>();

  for (const id of heap.keys()) {
    refCounts.set(id, 0);
  }

  const envQueue: string[] = [];
  const enqueueEnv = (envId: string | null) => {
    if (!envId || activeEnvIds.has(envId)) return;
    if (!environments.has(envId)) return;
    activeEnvIds.add(envId);
    envQueue.push(envId);
  };

  // Roots: Global + active Call Stack environments
  enqueueEnv('env_global');
  for (const frame of callStack) {
    enqueueEnv(frame.environmentId);
  }

  const visitVal = (val: RuntimeVal) => {
    if (val.type !== 'ref') return;
    if (!reachableHeapIds.has(val.heapId)) {
      reachableHeapIds.add(val.heapId);
      const record = heap.get(val.heapId);
      if (!record) return;
      if (record.kind === 'object') {
        for (const propVal of record.properties.values()) {
          visitVal(propVal);
        }
      } else if (record.kind === 'array') {
        for (const el of record.elements) {
          visitVal(el);
        }
      } else if (record.kind === 'function') {
        enqueueEnv(record.closureEnvId);
      }
    }
  };

  while (envQueue.length > 0) {
    const envId = envQueue.shift()!;
    const env = environments.get(envId);
    if (!env) continue;
    enqueueEnv(env.parentId);
    for (const binding of env.bindings.values()) {
      visitVal(binding.value);
    }
  }

  // Count incoming references from active environments & reachable heap objects
  for (const envId of activeEnvIds) {
    const env = environments.get(envId);
    if (!env) continue;
    for (const binding of env.bindings.values()) {
      if (binding.value.type === 'ref') {
        refCounts.set(
          binding.value.heapId,
          (refCounts.get(binding.value.heapId) ?? 0) + 1
        );
      }
    }
  }

  for (const heapId of reachableHeapIds) {
    const rec = heap.get(heapId);
    if (!rec) continue;
    if (rec.kind === 'object') {
      for (const propVal of rec.properties.values()) {
        if (propVal.type === 'ref') {
          refCounts.set(
            propVal.heapId,
            (refCounts.get(propVal.heapId) ?? 0) + 1
          );
        }
      }
    } else if (rec.kind === 'array') {
      for (const el of rec.elements) {
        if (el.type === 'ref') {
          refCounts.set(el.heapId, (refCounts.get(el.heapId) ?? 0) + 1);
        }
      }
    }
  }

  return { reachableHeapIds, activeEnvIds, refCounts };
}

export function captureSnapshot(params: {
  stepIndex: number;
  phase: ExecutionPhase;
  line: number | null;
  column: number | null;
  description: string;
  callStack: InternalFrame[];
  environments: Map<string, EnvRecord>;
  activeEnvironmentId: string;
  heap: Map<string, HeapRecord>;
  consoleOutput: ConsoleEntry[];
  errorMessage?: string;
  scopeLookupPath?: string[];
  resolvedEnvId?: string;
  resolvedName?: string;
}): ExecutionStepSnapshot {
  const {
    stepIndex,
    phase,
    line,
    column,
    description,
    callStack,
    environments,
    activeEnvironmentId,
    heap,
    consoleOutput,
    errorMessage,
    scopeLookupPath,
    resolvedEnvId,
    resolvedName,
  } = params;

  const { reachableHeapIds, activeEnvIds, refCounts } = computeReachability(
    callStack,
    environments,
    heap
  );

  const stackEnvIds = new Set(callStack.map((f) => f.environmentId));

  // Show environments that are either currently active/reachable or global
  const envSnapshots: LexicalEnvironmentSnapshot[] = [];
  for (const env of environments.values()) {
    if (!activeEnvIds.has(env.id) && env.id !== activeEnvironmentId) {
      continue;
    }

    const isClosureOnly =
      env.kind === 'function' && !stackEnvIds.has(env.id);

    const bindings: VariableBinding[] = Array.from(env.bindings.entries()).map(
      ([name, b]) => ({
        name,
        bindingKind: b.kind,
        value: formatRuntimeVal(b.value, heap),
        initialized: b.value.type !== 'uninitialized',
        mutatedInStep: Boolean(b.mutatedInStep),
      })
    );

    envSnapshots.push({
      id: env.id,
      label: isClosureOnly ? `${env.label} [Closure]` : env.label,
      parentId: env.parentId,
      kind: isClosureOnly ? 'closure' : env.kind,
      bindings,
      isActiveLookupTarget: scopeLookupPath?.includes(env.id) ?? false,
      lookupResolvedName: resolvedEnvId === env.id ? resolvedName : undefined,
    });
  }

  const frameSnapshots: CallStackFrameSnapshot[] = callStack.map((f) => ({
    id: f.id,
    name: f.name,
    kind: f.kind,
    environmentId: f.environmentId,
    callSiteLine: f.callSiteLine,
  }));

  const heapSnapshots: HeapObjectSnapshot[] = [];
  for (const rec of heap.values()) {
    const properties: HeapPropertyEntry[] = [];
    if (rec.kind === 'object') {
      for (const [key, val] of rec.properties.entries()) {
        properties.push({
          key,
          value: formatRuntimeVal(val, heap),
          mutatedInStep: rec.mutatedProps.has(key),
        });
      }
    } else if (rec.kind === 'array') {
      rec.elements.forEach((el, idx) => {
        properties.push({
          key: String(idx),
          value: formatRuntimeVal(el, heap),
          mutatedInStep: rec.mutatedIndices.has(String(idx)),
        });
      });
    }

    heapSnapshots.push({
      id: rec.id,
      kind: rec.kind,
      label: rec.label,
      properties,
      reachable: reachableHeapIds.has(rec.id),
      referenceCount: refCounts.get(rec.id) ?? 0,
      createdAtStep: rec.createdAtStep,
      mutatedInStep: rec.mutatedInStep,
      closureEnvironmentId:
        rec.kind === 'function' ? rec.closureEnvId : undefined,
    });
  }

  return {
    stepIndex,
    phase,
    line,
    column,
    description,
    callStack: frameSnapshots,
    environments: envSnapshots,
    activeEnvironmentId,
    heap: heapSnapshots,
    consoleOutput: [...consoleOutput],
    errorMessage,
    scopeLookupPath: scopeLookupPath ? [...scopeLookupPath] : undefined,
  };
}
