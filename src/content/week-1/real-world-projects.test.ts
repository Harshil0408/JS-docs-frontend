import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { getTopicById } from '@/config/curriculum';
import { WEEK_1_REAL_WORLD_PROJECTS } from '@/content/week-1/real-world-projects';
import { buildChallengeWorkerScript } from '@/features/challenges/lib/challenge-evaluator';
import type { ChallengeDefinition } from '@/types/curriculum';

function runInVm(script: string) {
  const fn = vm.runInNewContext(`(function(){ "use strict"; ${script} })`, {});
  return fn() as { allPassed: boolean; results: Array<{ id: string; passed: boolean; error?: string }> };
}

const REFERENCE_BUILD_SOLUTIONS: Record<string, string> = {
  'rw-closure-state-store': `
    function createStore(initialState) {
      let state = { ...initialState };
      const listeners = new Set();
      return {
        getState() { return state; },
        setState(partialOrUpdater) {
          const prev = state;
          const patch = typeof partialOrUpdater === "function" ? partialOrUpdater(state) : partialOrUpdater;
          state = { ...state, ...patch };
          for (const listener of [...listeners]) listener(state, prev);
        },
        subscribe(listener) {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
      };
    }
  `,
  'rw-deep-clone-utility': `
    function deepClone(value, seen = new WeakMap()) {
      if (typeof value === "function") throw new TypeError("Functions are not cloneable");
      if (value === null || typeof value !== "object") return value;
      if (seen.has(value)) return seen.get(value);
      if (value instanceof Date) return new Date(value.getTime());
      if (value instanceof RegExp) return new RegExp(value.source, value.flags);
      if (value instanceof Map) {
        const clonedMap = new Map();
        seen.set(value, clonedMap);
        for (const [k, v] of value.entries()) clonedMap.set(deepClone(k, seen), deepClone(v, seen));
        return clonedMap;
      }
      if (value instanceof Set) {
        const clonedSet = new Set();
        seen.set(value, clonedSet);
        for (const v of value.values()) clonedSet.add(deepClone(v, seen));
        return clonedSet;
      }
      const out = Array.isArray(value) ? [] : {};
      seen.set(value, out);
      for (const key of Object.keys(value)) out[key] = deepClone(value[key], seen);
      return out;
    }
  `,
  'rw-custom-event-emitter': `
    function createEventEmitter() {
      const map = new Map();
      const onceWrapperMap = new WeakMap();
      return {
        on(eventName, listener) {
          let set = map.get(eventName);
          if (!set) { set = new Set(); map.set(eventName, set); }
          set.add(listener);
          return () => this.off(eventName, listener);
        },
        once(eventName, listener) {
          const wrapper = (...args) => {
            this.off(eventName, wrapper);
            listener(...args);
          };
          onceWrapperMap.set(listener, wrapper);
          return this.on(eventName, wrapper);
        },
        off(eventName, listener) {
          const set = map.get(eventName);
          if (!set) return;
          set.delete(listener);
          const wrapped = onceWrapperMap.get(listener);
          if (wrapped) set.delete(wrapped);
          if (set.size === 0) map.delete(eventName);
        },
        emit(eventName, ...args) {
          const set = map.get(eventName);
          if (!set || set.size === 0) return 0;
          const snapshot = [...set];
          for (const fn of snapshot) fn(...args);
          return snapshot.length;
        },
        listenerCount(eventName) {
          return map.get(eventName)?.size ?? 0;
        },
      };
    }
  `,
  'rw-memoize-utility': `
    function memoize(fn, options = {}) {
      const maxSize = options.maxSize ?? 50;
      const keyResolver = options.keyResolver ?? ((...args) => JSON.stringify(args));
      const cache = new Map();
      function memoized(...args) {
        const key = keyResolver(...args);
        if (cache.has(key)) {
          const val = cache.get(key);
          cache.delete(key);
          cache.set(key, val);
          return val;
        }
        const computed = fn.apply(this, args);
        cache.set(key, computed);
        if (cache.size > maxSize) {
          const oldestKey = cache.keys().next().value;
          cache.delete(oldestKey);
        }
        return computed;
      }
      memoized.size = () => cache.size;
      memoized.clear = () => cache.clear();
      return memoized;
    }
  `,
  'rw-data-transform-pipeline': `
    function runRecordPipeline(records, config = {}) {
      const processed = [];
      let rejectedCount = 0;
      for (const r of records) {
        if (!r.active || (config.minScore !== undefined && r.score < config.minScore)) {
          rejectedCount += 1;
          continue;
        }
        let next = { ...r };
        if (config.normalizeName && typeof next.name === "string") {
          const trimmed = next.name.trim();
          next = {
            ...next,
            name: trimmed ? trimmed[0].toUpperCase() + trimmed.slice(1).toLowerCase() : "",
          };
        }
        if (typeof config.mapRecord === "function") {
          next = config.mapRecord(next);
        }
        processed.push(next);
      }
      return { processed, rejectedCount };
    }
  `,
  'rw-function-composition-kit': `
    function pipe(...fns) {
      for (const fn of fns) if (typeof fn !== "function") throw new TypeError("Expected function");
      if (fns.length === 0) return (x) => x;
      const [first, ...rest] = fns;
      return (...args) => rest.reduce((acc, fn) => fn(acc), first(...args));
    }
    function compose(...fns) {
      for (const fn of fns) if (typeof fn !== "function") throw new TypeError("Expected function");
      if (fns.length === 0) return (x) => x;
      const reversed = [...fns].reverse();
      const [first, ...rest] = reversed;
      return (...args) => rest.reduce((acc, fn) => fn(acc), first(...args));
    }
    function curryN(arity, fn) {
      function step(prev) {
        return (...next) => {
          const all = [...prev, ...next];
          return all.length >= arity ? fn(...all) : step(all);
        };
      }
      return step([]);
    }
  `,
  'rw-custom-array-library': `
    function mapList(arr, fn) {
      const out = [];
      for (let i = 0; i < arr.length; i += 1) out.push(fn(arr[i], i, arr));
      return out;
    }
    function filterList(arr, pred) {
      const out = [];
      for (let i = 0; i < arr.length; i += 1) if (pred(arr[i], i, arr)) out.push(arr[i]);
      return out;
    }
    function reduceList(arr, fn, initialValue) {
      let acc = initialValue;
      let start = 0;
      if (arguments.length < 3) {
        if (arr.length === 0) throw new TypeError("Reduce of empty array with no initial value");
        acc = arr[0];
        start = 1;
      }
      for (let i = start; i < arr.length; i += 1) acc = fn(acc, arr[i], i, arr);
      return acc;
    }
    function chunkList(arr, size) {
      if (!Number.isInteger(size) || size <= 0) throw new RangeError("Chunk size must be positive");
      const out = [];
      for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
      return out;
    }
  `,
};

describe('Week 1 Real-World Engineering Builds', () => {
  it('defines all 7 real-world builds linked to valid Week 1 topics', () => {
    expect(WEEK_1_REAL_WORLD_PROJECTS.length).toBe(7);
    for (const proj of WEEK_1_REAL_WORLD_PROJECTS) {
      expect(proj.relatedTopicIds.length).toBeGreaterThanOrEqual(1);
      for (const tid of proj.relatedTopicIds) {
        expect(getTopicById(tid)).toBeDefined();
      }
      expect(proj.functionalRequirements.length).toBeGreaterThanOrEqual(2);
      expect(proj.extensionTasks.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('rejects starter templates and passes all reference implementations cleanly', () => {
    for (const proj of WEEK_1_REAL_WORLD_PROJECTS) {
      const adapted: ChallengeDefinition = {
        id: proj.id,
        topicId: proj.relatedTopicIds[0]!,
        title: proj.title,
        difficulty: proj.difficulty,
        kind: 'code',
        prompt: proj.realWorldProblem,
        starterCode: proj.starterCode,
        testCases: proj.testCases,
        hints: proj.technicalConstraints,
        referenceInsight: proj.whyUseful,
      };

      const starterOutcome = runInVm(
        buildChallengeWorkerScript(proj.starterCode, adapted)
      );
      expect(starterOutcome.allPassed).toBe(false);

      const refCode = REFERENCE_BUILD_SOLUTIONS[proj.id];
      expect(refCode).toBeDefined();
      const refOutcome = runInVm(buildChallengeWorkerScript(refCode!, adapted));
      expect(refOutcome.allPassed).toBe(true);
    }
  });
});
