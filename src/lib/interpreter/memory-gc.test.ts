import { describe, expect, it } from 'vitest';
import { traceJavaScriptExecution } from '@/lib/interpreter/engine';
import { EXECUTION_PRESETS } from '@/lib/interpreter/presets';

describe('Module B Memory, References & GC Reachability', () => {
  it('executes all Module B presets cleanly without errors', () => {
    const moduleBPresets = EXECUTION_PRESETS.filter(
      (p) => p.module === 'module-b'
    );
    expect(moduleBPresets.length).toBeGreaterThanOrEqual(9);

    for (const preset of moduleBPresets) {
      const trace = traceJavaScriptExecution(preset.code);
      expect(trace.ok).toBe(true);
      expect(trace.steps.length).toBeGreaterThan(1);
    }
  });

  it('models shared object references and nested mutation across aliases', () => {
    const code = `
const user1 = { name: "John", address: { city: "Surat" } };
const user2 = user1;
user2.address.city = "Mumbai";
console.log(user1.address.city);
console.log(user1 === user2);
`.trim();

    const trace = traceJavaScriptExecution(code);
    expect(trace.ok).toBe(true);
    const finalStep = trace.steps[trace.steps.length - 1];

    const globalEnv = finalStep.environments.find((e) => e.id === 'env_global');
    const user1Ref = globalEnv?.bindings.find((b) => b.name === 'user1')?.value.heapId;
    const user2Ref = globalEnv?.bindings.find((b) => b.name === 'user2')?.value.heapId;

    expect(user1Ref).toBeDefined();
    expect(user1Ref).toBe(user2Ref);

    const sharedObj = finalStep.heap.find((h) => h.id === user1Ref);
    expect(sharedObj?.referenceCount).toBe(2);
    expect(finalStep.consoleOutput[0].text).toBe('Mumbai');
    expect(finalStep.consoleOutput[1].text).toBe('true');
  });

  it('distinguishes shallow spread copy from structuredClone deep copy', () => {
    const code = `
const original = { name: "John", address: { city: "Surat" } };
const shallow = { ...original };
const deep = structuredClone(original);
console.log(original === shallow, original.address === shallow.address);
console.log(original === deep, original.address === deep.address);
`.trim();

    const trace = traceJavaScriptExecution(code);
    expect(trace.ok).toBe(true);
    const finalStep = trace.steps[trace.steps.length - 1];

    expect(finalStep.consoleOutput[0].text).toBe('false true');
    expect(finalStep.consoleOutput[1].text).toBe('false false');
  });

  it('tracks Mark-and-Sweep reachability accurately as references are dropped', () => {
    const code = `
let primary = { cache: { size: 128 } };
let backup = primary.cache;
primary = null;
backup = null;
`.trim();

    const trace = traceJavaScriptExecution(code);
    expect(trace.ok).toBe(true);

    // After primary = null, outer object is unreachable while inner cache stays reachable via backup
    const afterDropPrimary = trace.steps.find((s) =>
      s.description.includes('Assign / mutate at line 3')
    );
    expect(afterDropPrimary).toBeDefined();
    const reachableAfterFirstDrop = afterDropPrimary?.heap.filter(
      (h) => h.kind !== 'function' && h.reachable
    );
    const unreachableAfterFirstDrop = afterDropPrimary?.heap.filter(
      (h) => h.kind !== 'function' && !h.reachable
    );
    expect(reachableAfterFirstDrop?.length).toBe(1);
    expect(unreachableAfterFirstDrop?.length).toBe(1);

    // After backup = null, both heap objects become unreachable
    const finalStep = trace.steps[trace.steps.length - 1];
    const dataHeap = finalStep.heap.filter((h) => h.kind !== 'function');
    expect(dataHeap.length).toBe(2);
    expect(dataHeap.every((h) => !h.reachable)).toBe(true);
  });
});
