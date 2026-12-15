const POSITIONAL_OPTION_PATTERN =
  /\b(all|none|both)\s+of\s+the\s+above\b|\b(both|either)\s+(option\s+)?[A-D]\s+and\s+(option\s+)?[A-D]\b/i;

/**
 * Deterministic 32-bit FNV-1a hash converting any string/number seed into a
 * non-zero unsigned integer suitable for reproducible option shuffling.
 */
export function hashSeed(input: string | number): number {
  const str = String(input);
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) || 1;
}

export interface ShuffledMcqResult<T extends string = string> {
  options: T[];
  correctOptionIndex: number;
  optionExplanations?: string[];
}

/**
 * Deterministically shuffles MCQ options while remapping `correctOptionIndex`
 * and `optionExplanations` in exact lockstep.
 *
 * Automatically skips shuffling if any option explicitly references positional
 * choices (e.g. "All of the above" or "Both A and B").
 */
export function shuffleMcqOptions<T extends string = string>(params: {
  options: readonly T[];
  correctOptionIndex: number;
  optionExplanations?: readonly string[];
  seed: string | number;
}): ShuffledMcqResult<T> {
  const { options, correctOptionIndex, optionExplanations, seed } = params;

  if (
    options.length < 2 ||
    correctOptionIndex < 0 ||
    correctOptionIndex >= options.length ||
    options.some((opt) => POSITIONAL_OPTION_PATTERN.test(opt))
  ) {
    return {
      options: [...options],
      correctOptionIndex,
      optionExplanations: optionExplanations
        ? [...optionExplanations]
        : undefined,
    };
  }

  const indexed = options.map((option, originalIndex) => ({
    option,
    originalIndex,
    explanation: optionExplanations?.[originalIndex],
  }));

  // Mulberry32 PRNG for uniform Fisher-Yates permutation across all indices
  let state = hashSeed(seed);
  const nextUint32 = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };

  for (let i = indexed.length - 1; i > 0; i -= 1) {
    const j = nextUint32() % (i + 1);
    const tmp = indexed[i];
    indexed[i] = indexed[j];
    indexed[j] = tmp;
  }

  const nextCorrectIndex = indexed.findIndex(
    (entry) => entry.originalIndex === correctOptionIndex
  );

  return {
    options: indexed.map((entry) => entry.option),
    correctOptionIndex:
      nextCorrectIndex >= 0 ? nextCorrectIndex : correctOptionIndex,
    optionExplanations: optionExplanations
      ? indexed.map((entry) => entry.explanation ?? '')
      : undefined,
  };
}
