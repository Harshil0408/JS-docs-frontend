export type HofMethodName =
  | 'map'
  | 'filter'
  | 'reduce'
  | 'forEach'
  | 'find'
  | 'some'
  | 'every';

export interface HofTraceStep {
  iteration: number;
  index: number;
  inputValue: unknown;
  callbackOutput: unknown;
  accumulatorOrResult: unknown;
  shortCircuited?: boolean;
}

export interface HofExecutionSummary {
  method: HofMethodName;
  inputArray: unknown[];
  finalResult: unknown;
  nativeResult?: unknown;
  nativeMatches?: boolean;
  steps: HofTraceStep[];
  logs: string[];
}

export const HOF_METHOD_INFO: Record<
  HofMethodName,
  {
    label: string;
    signature: string;
    defaultCallback: string;
    defaultInitialValue?: string;
    implementationSource: string;
  }
> = {
  map: {
    label: 'myMap',
    signature: 'myMap(array, (item, index) => transformed)',
    defaultCallback: '(item, index) => item * 2 + index',
    implementationSource: `function myMap(arr, callback) {
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    result.push(callback(arr[i], i, arr));
  }
  return result;
}`,
  },
  filter: {
    label: 'myFilter',
    signature: 'myFilter(array, (item, index) => boolean)',
    defaultCallback: '(item) => item >= 10',
    implementationSource: `function myFilter(arr, callback) {
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    if (callback(arr[i], i, arr)) {
      result.push(arr[i]);
    }
  }
  return result;
}`,
  },
  reduce: {
    label: 'myReduce',
    signature: 'myReduce(array, (acc, item, index) => nextAcc, initialValue)',
    defaultCallback: '(acc, item) => acc + item',
    defaultInitialValue: '0',
    implementationSource: `function myReduce(arr, callback, initialValue) {
  let acc = initialValue;
  for (let i = 0; i < arr.length; i++) {
    acc = callback(acc, arr[i], i, arr);
  }
  return acc;
}`,
  },
  forEach: {
    label: 'myForEach',
    signature: 'myForEach(array, (item, index) => void)',
    defaultCallback: '(item, index) => console.log("Index", index, "->", item)',
    implementationSource: `function myForEach(arr, callback) {
  for (let i = 0; i < arr.length; i++) {
    callback(arr[i], i, arr);
  }
}`,
  },
  find: {
    label: 'myFind',
    signature: 'myFind(array, (item, index) => boolean)',
    defaultCallback: '(item) => item > 12',
    implementationSource: `function myFind(arr, callback) {
  for (let i = 0; i < arr.length; i++) {
    if (callback(arr[i], i, arr)) {
      return arr[i];
    }
  }
  return undefined;
}`,
  },
  some: {
    label: 'mySome',
    signature: 'mySome(array, (item, index) => boolean)',
    defaultCallback: '(item) => item % 2 === 0',
    implementationSource: `function mySome(arr, callback) {
  for (let i = 0; i < arr.length; i++) {
    if (callback(arr[i], i, arr)) {
      return true;
    }
  }
  return false;
}`,
  },
  every: {
    label: 'myEvery',
    signature: 'myEvery(array, (item, index) => boolean)',
    defaultCallback: '(item) => item > 0',
    implementationSource: `function myEvery(arr, callback) {
  for (let i = 0; i < arr.length; i++) {
    if (!callback(arr[i], i, arr)) {
      return false;
    }
  }
  return true;
}`,
  },
};

export function myMap<T, U>(
  arr: readonly T[],
  callback: (item: T, index: number, array: readonly T[]) => U
): U[] {
  const out: U[] = [];
  for (let i = 0; i < arr.length; i += 1) {
    out.push(callback(arr[i], i, arr));
  }
  return out;
}

export function myFilter<T>(
  arr: readonly T[],
  callback: (item: T, index: number, array: readonly T[]) => boolean
): T[] {
  const out: T[] = [];
  for (let i = 0; i < arr.length; i += 1) {
    if (callback(arr[i], i, arr)) {
      out.push(arr[i]);
    }
  }
  return out;
}

export function myReduce<T, A>(
  arr: readonly T[],
  callback: (acc: A, item: T, index: number, array: readonly T[]) => A,
  initialValue: A
): A {
  let acc = initialValue;
  for (let i = 0; i < arr.length; i += 1) {
    acc = callback(acc, arr[i], i, arr);
  }
  return acc;
}

export function myForEach<T>(
  arr: readonly T[],
  callback: (item: T, index: number, array: readonly T[]) => void
): void {
  for (let i = 0; i < arr.length; i += 1) {
    callback(arr[i], i, arr);
  }
}

export function myFind<T>(
  arr: readonly T[],
  callback: (item: T, index: number, array: readonly T[]) => boolean
): T | undefined {
  for (let i = 0; i < arr.length; i += 1) {
    if (callback(arr[i], i, arr)) return arr[i];
  }
  return undefined;
}

export function mySome<T>(
  arr: readonly T[],
  callback: (item: T, index: number, array: readonly T[]) => boolean
): boolean {
  for (let i = 0; i < arr.length; i += 1) {
    if (callback(arr[i], i, arr)) return true;
  }
  return false;
}

export function myEvery<T>(
  arr: readonly T[],
  callback: (item: T, index: number, array: readonly T[]) => boolean
): boolean {
  for (let i = 0; i < arr.length; i += 1) {
    if (!callback(arr[i], i, arr)) return false;
  }
  return true;
}

/**
 * Generates an instrumented Web Worker script that executes the user's callback
 * via custom HOF implementations and records per-iteration trace snapshots.
 */
export function buildHofWorkerScript(params: {
  method: HofMethodName;
  inputArrayLiteral: string;
  callbackCode: string;
  initialValueLiteral?: string;
}): string {
  const { method, inputArrayLiteral, callbackCode, initialValueLiteral = '0' } = params;
  return `
    const input = ${inputArrayLiteral};
    if (!Array.isArray(input)) {
      throw new TypeError("Input must evaluate to an Array.");
    }
    const userCb = (${callbackCode});
    if (typeof userCb !== "function") {
      throw new TypeError("Callback must be a function.");
    }

    const steps = [];
    const method = ${JSON.stringify(method)};
    let finalResult;

    if (method === "map") {
      const out = [];
      for (let i = 0; i < input.length; i++) {
        const res = userCb(input[i], i, input);
        out.push(res);
        steps.push({
          iteration: i + 1,
          index: i,
          inputValue: input[i],
          callbackOutput: res,
          accumulatorOrResult: out.slice(),
        });
      }
      finalResult = out;
    } else if (method === "filter") {
      const out = [];
      for (let i = 0; i < input.length; i++) {
        const keep = Boolean(userCb(input[i], i, input));
        if (keep) out.push(input[i]);
        steps.push({
          iteration: i + 1,
          index: i,
          inputValue: input[i],
          callbackOutput: keep,
          accumulatorOrResult: out.slice(),
        });
      }
      finalResult = out;
    } else if (method === "reduce") {
      let acc = ${initialValueLiteral};
      for (let i = 0; i < input.length; i++) {
        acc = userCb(acc, input[i], i, input);
        steps.push({
          iteration: i + 1,
          index: i,
          inputValue: input[i],
          callbackOutput: acc,
          accumulatorOrResult: acc,
        });
      }
      finalResult = acc;
    } else if (method === "forEach") {
      for (let i = 0; i < input.length; i++) {
        const out = userCb(input[i], i, input);
        steps.push({
          iteration: i + 1,
          index: i,
          inputValue: input[i],
          callbackOutput: out === undefined ? "undefined" : out,
          accumulatorOrResult: "void (no return)",
        });
      }
      finalResult = "undefined";
    } else if (method === "find") {
      let found = undefined;
      for (let i = 0; i < input.length; i++) {
        const matched = Boolean(userCb(input[i], i, input));
        if (matched) found = input[i];
        steps.push({
          iteration: i + 1,
          index: i,
          inputValue: input[i],
          callbackOutput: matched,
          accumulatorOrResult: matched ? input[i] : "not yet",
          shortCircuited: matched,
        });
        if (matched) break;
      }
      finalResult = found === undefined ? "undefined" : found;
    } else if (method === "some") {
      let any = false;
      for (let i = 0; i < input.length; i++) {
        const matched = Boolean(userCb(input[i], i, input));
        if (matched) any = true;
        steps.push({
          iteration: i + 1,
          index: i,
          inputValue: input[i],
          callbackOutput: matched,
          accumulatorOrResult: any,
          shortCircuited: matched,
        });
        if (matched) break;
      }
      finalResult = any;
    } else if (method === "every") {
      let all = true;
      for (let i = 0; i < input.length; i++) {
        const matched = Boolean(userCb(input[i], i, input));
        if (!matched) all = false;
        steps.push({
          iteration: i + 1,
          index: i,
          inputValue: input[i],
          callbackOutput: matched,
          accumulatorOrResult: all,
          shortCircuited: !matched,
        });
        if (!matched) break;
      }
      finalResult = all;
    }

    let nativeResult;
    if (method === "reduce") {
      nativeResult = input.reduce(userCb, ${initialValueLiteral});
    } else if (method === "forEach") {
      input.forEach(function(){});
      nativeResult = "undefined";
    } else if (method === "find") {
      const nFound = input.find(userCb);
      nativeResult = nFound === undefined ? "undefined" : nFound;
    } else {
      nativeResult = input[method](userCb);
    }

    const nativeMatches = JSON.stringify(finalResult) === JSON.stringify(nativeResult);
    return { method, inputArray: input, finalResult, nativeResult, nativeMatches, steps };
  `;
}
