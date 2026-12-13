export interface ExplainedJsError {
  category:
    | 'syntax'
    | 'reference'
    | 'type'
    | 'range'
    | 'assertion'
    | 'abort'
    | 'timeout'
    | 'runtime';
  title: string;
  beginnerExplanation: string;
  checklist: string[];
  rawError: string;
}

/**
 * Translates raw JavaScript engine or test-assertion error strings into
 * clear beginner-friendly guidance while preserving the exact technical error.
 */
export function explainJsErrorForBeginner(rawError: string): ExplainedJsError {
  const clean = rawError.trim();

  if (/timed out|timeout|limit/i.test(clean)) {
    return {
      category: 'timeout',
      title: 'Execution Timed Out (Possible Infinite Loop)',
      beginnerExplanation:
        'Your code kept running longer than allowed before finishing.',
      checklist: [
        'Check any `for` or `while` loop to confirm its loop counter actually changes toward the exit condition.',
        'Check recursive functions for a clear base case return.',
      ],
      rawError: clean,
    };
  }

  const refMatch = clean.match(/ReferenceError:\s*([^\s]+)\s+is not defined/i);
  if (refMatch || /before initialization/i.test(clean)) {
    const varName = refMatch?.[1] ?? 'that variable';
    if (/before initialization/i.test(clean)) {
      return {
        category: 'reference',
        title: 'ReferenceError (Temporal Dead Zone)',
        beginnerExplanation:
          'You tried reading a `let` or `const` variable before the line where it is initialized.',
        checklist: [
          'Move the `let` or `const` declaration above the first line that reads it.',
          'Verify whether an inner variable shares a name with an outer variable.',
        ],
        rawError: clean,
      };
    }
    return {
      category: 'reference',
      title: 'ReferenceError (Unknown Variable Name)',
      beginnerExplanation: `JavaScript cannot find a variable or function named \`${varName}\` in the current scope.`,
      checklist: [
        `Check spelling and capitalization of \`${varName}\` (JavaScript is case-sensitive).`,
        'Confirm the variable was declared with `const` / `let` in an enclosing accessible scope.',
      ],
      rawError: clean,
    };
  }

  if (/SyntaxError/i.test(clean) || /Unexpected token|Unexpected end of input|Unexpected identifier/i.test(clean)) {
    return {
      category: 'syntax',
      title: 'SyntaxError (Code Structure Problem)',
      beginnerExplanation:
        'JavaScript could not parse your code before running it because punctuation or keywords are incomplete.',
      checklist: [
        'Count matching parentheses `(...)`, curly braces `{...}`, brackets `[...]`, and quotes.',
        'Check for missing commas inside objects/arrays or accidental assignments inside expressions.',
      ],
      rawError: clean,
    };
  }

  if (/TypeError/i.test(clean)) {
    if (/is not a function/i.test(clean)) {
      return {
        category: 'type',
        title: 'TypeError (Value Is Not Callable)',
        beginnerExplanation:
          'You used `()` to call a value as a function, but at runtime that value was undefined, a number, string, object, or boolean.',
        checklist: [
          'Verify you returned a function where a function was expected (especially in closures/currying).',
          'Check method spelling (e.g., `.push`, `.map`, `.slice`).',
        ],
        rawError: clean,
      };
    }
    if (/Cannot read properties of (undefined|null)|Cannot set properties/i.test(clean)) {
      return {
        category: 'type',
        title: 'TypeError (Reading a Missing Object or Value)',
        beginnerExplanation:
          'Your code tried to access a property (like `user.name` or `arr.length`) on `undefined` or `null`.',
        checklist: [
          'Confirm every function along the path actually has a `return` statement.',
          'Check whether a missing value needs an early return guard or optional chaining (`?.`).',
        ],
        rawError: clean,
      };
    }
    return {
      category: 'type',
      title: 'TypeError (Wrong Value Type for Operation)',
      beginnerExplanation:
        'A value had a different type than what this operation expects (for example, reassigning a `const` variable).',
      checklist: [
        'Use `let` instead of `const` if you intend to reassign the variable binding.',
        'Confirm array methods or numeric helpers are operating on arrays/numbers.',
      ],
      rawError: clean,
    };
  }

  if (/RangeError/i.test(clean) || /Maximum call stack/i.test(clean)) {
    return {
      category: 'range',
      title: 'RangeError (Out of Range / Stack Overflow)',
      beginnerExplanation:
        'Either a number/length fell outside its allowed range, or recursive calls nested until the Call Stack filled up.',
      checklist: [
        'Verify your recursive base case condition stops before repeating infinitely.',
        'Check numeric bounds such as `Array(n)` or invalid decimal formatting arguments.',
      ],
      rawError: clean,
    };
  }

  if (/AbortError/i.test(clean)) {
    return {
      category: 'abort',
      title: 'Operation Cancelled (AbortError)',
      beginnerExplanation:
        'An in-flight asynchronous operation was stopped intentionally via an `AbortSignal`.',
      checklist: [
        'Check if your test or cleanup triggered `controller.abort()` as intended.',
        'Handle cancellation cleanly without treating intentional aborts as network crashes.',
      ],
      rawError: clean,
    };
  }

  if (/Expected /i.test(clean)) {
    return {
      category: 'assertion',
      title: 'Test Check Mismatch (Output Differs From Expected)',
      beginnerExplanation:
        'Your code ran without crashing, but its returned value or side effect differed from what the check expected.',
      checklist: [
        'Confirm your function uses `return` rather than only calling `console.log`.',
        'Compare Expected vs. Actual carefully for types (for example, `"10"` string vs. `10` number) and edge inputs.',
      ],
      rawError: clean,
    };
  }

  return {
    category: 'runtime',
    title: 'Runtime Error',
    beginnerExplanation:
      'JavaScript encountered an unexpected error while executing this snippet.',
    checklist: [
      'Read the error message line by line and inspect variables right before the failing step with `console.log(...)`.',
    ],
    rawError: clean,
  };
}
