import { describe, expect, it } from 'vitest';
import { traceJavaScriptExecution } from '@/lib/interpreter/engine';

describe('traceJavaScriptExecution (Acorn AST Engine)', () => {
  it('traces outer/inner lexical scope lookup and call stack push/pop', () => {
    const code = `
function outer() {
  let name = "John";
  function inner() {
    console.log(name);
  }
  inner();
}
outer();
`.trim();

    const trace = traceJavaScriptExecution(code);
    expect(trace.ok).toBe(true);

    // Step 0: Global Creation Phase has outer bound
    const step0 = trace.steps[0];
    expect(step0.phase).toBe('creation');
    expect(step0.callStack.map((f) => f.name)).toEqual(['Global']);
    expect(
      step0.environments[0].bindings.find((b) => b.name === 'outer')?.value.kind
    ).toBe('function');

    // Step where inner() executes console.log(name)
    const logStep = trace.steps.find((s) =>
      s.consoleOutput.some((c) => c.text === 'John')
    );
    expect(logStep).toBeDefined();
    expect(logStep?.callStack.map((f) => f.name)).toEqual([
      'Global',
      'outer()',
      'inner()',
    ]);
    expect(logStep?.scopeLookupPath?.length).toBe(2);

    // Final step returns back to Global frame only
    const lastStep = trace.steps[trace.steps.length - 1];
    expect(lastStep.phase).toBe('complete');
    expect(lastStep.callStack.map((f) => f.name)).toEqual(['Global']);
  });

  it('models Creation Phase hoisting for var, function, and TDZ let/const', () => {
    const code = `
console.log(v);
var v = 42;
let l = 10;
const c = 20;
function hoisted() { return 1; }
`.trim();

    const trace = traceJavaScriptExecution(code);
    expect(trace.ok).toBe(true);

    const creation = trace.steps[0];
    const bindings = creation.environments[0].bindings;
    expect(bindings.find((b) => b.name === 'v')?.value.display).toBe('undefined');
    expect(bindings.find((b) => b.name === 'l')?.initialized).toBe(false);
    expect(bindings.find((b) => b.name === 'c')?.initialized).toBe(false);
    expect(bindings.find((b) => b.name === 'hoisted')?.value.kind).toBe('function');

    const last = trace.steps[trace.steps.length - 1];
    expect(last.consoleOutput[0].text).toBe('undefined');
  });

  it('throws ReferenceError on Temporal Dead Zone access', () => {
    const code = `
let x = "outer";
function test() {
  console.log(x);
  let x = "inner";
}
test();
`.trim();

    const trace = traceJavaScriptExecution(code);
    expect(trace.ok).toBe(false);
    expect(trace.error?.kind).toBe('runtime');
    expect(trace.error?.message).toContain("Cannot access 'x' before initialization");
  });

  it('throws TypeError on const reassignment', () => {
    const code = `
const api = "v1";
api = "v2";
`.trim();

    const trace = traceJavaScriptExecution(code);
    expect(trace.ok).toBe(false);
    expect(trace.error?.message).toContain('Assignment to constant variable');
  });

  it('distinguishes var shared loop binding from let per-iteration binding', () => {
    const code = `
const varFns = [];
const letFns = [];
for (var i = 0; i < 3; i++) {
  varFns.push(() => i);
}
for (let j = 0; j < 3; j++) {
  letFns.push(() => j);
}
console.log(varFns[0](), varFns[1](), varFns[2]());
console.log(letFns[0](), letFns[1](), letFns[2]());
`.trim();

    const trace = traceJavaScriptExecution(code);
    expect(trace.ok).toBe(true);
    const logs = trace.steps[trace.steps.length - 1].consoleOutput;
    expect(logs[0].text).toBe('3 3 3');
    expect(logs[1].text).toBe('0 1 2');
  });

  it('reports syntax, unsupported syntax, and step-limit guards cleanly', () => {
    const syntaxErr = traceJavaScriptExecution('const = ;');
    expect(syntaxErr.ok).toBe(false);
    expect(syntaxErr.error?.kind).toBe('syntax');

    const unsupported = traceJavaScriptExecution('class Demo {}');
    expect(unsupported.ok).toBe(false);
    expect(unsupported.error?.kind).toBe('unsupported');

    const loop = traceJavaScriptExecution('while (true) {}');
    expect(loop.ok).toBe(false);
    expect(loop.error?.kind).toBe('limit');
  });
});
