export interface ExecutionPreset {
  id: string;
  module: 'module-a' | 'module-b' | 'module-c';
  title: string;
  subtitle: string;
  code: string;
}

export const EXECUTION_PRESETS: ExecutionPreset[] = [
  // Module A Presets
  {
    id: 'outer-inner-scope',
    module: 'module-a',
    title: 'Lexical Scope & Scope Chain (outer → inner)',
    subtitle:
      'Watch Global & outer() frames stack, local allocation, inner() invocation, and scope chain lookup resolving name.',
    code: `function outer() {
  let name = "John";

  function inner() {
    console.log(name);
  }

  inner();
}

outer();`,
  },
  {
    id: 'nested-calls',
    module: 'module-a',
    title: 'Global vs Function Execution Contexts',
    subtitle:
      'Observe independent Function Execution Contexts created for each invocation of formatPrice().',
    code: `const currency = "INR";

function formatPrice(amount) {
  let tax = amount * 0.18;
  let total = amount + tax;
  console.log(currency, total);
  return total;
}

const orderA = formatPrice(100);
const orderB = formatPrice(250);`,
  },
  {
    id: 'creation-vs-execution',
    module: 'module-a',
    title: 'Memory Creation vs Execution Phase',
    subtitle:
      'Inspect Step 0 right after Creation Phase: var is undefined, function is callable, let/const sit in TDZ.',
    code: `console.log("var before assign:", count);
console.log("fn before line:", double(4));

var count = 10;
let mode = "active";
const limit = 50;

function double(n) {
  return n * 2;
}

console.log(count, mode, limit);`,
  },
  {
    id: 'call-stack-trace',
    module: 'module-a',
    title: 'Call Stack LIFO & Recursion Unwinding',
    subtitle:
      'Watch stack frames push on recursive calls and unwind in Last-In First-Out order.',
    code: `function factorial(n) {
  if (n <= 1) {
    return 1;
  }
  return n * factorial(n - 1);
}

const answer = factorial(3);
console.log("3! =", answer);`,
  },
  {
    id: 'tdz-trap',
    module: 'module-a',
    title: 'Temporal Dead Zone (TDZ) ReferenceError',
    subtitle:
      'Shadowing an outer let variable places the inner binding in TDZ before its line executes.',
    code: `let theme = "light";

function inspectTheme() {
  try {
    console.log(theme);
  } catch (err) {
    console.log("Caught:", err.message);
  }
  let theme = "dark";
  console.log("After init:", theme);
}

inspectTheme();`,
  },
  {
    id: 'var-vs-let-block',
    module: 'module-a',
    title: 'var vs let Block Scope & Loop Closures',
    subtitle:
      'Compare shared var loop binding against per-iteration lexical bindings created by let.',
    code: `const varFns = [];
const letFns = [];

for (var i = 0; i < 3; i++) {
  varFns.push(() => i);
}

for (let j = 0; j < 3; j++) {
  letFns.push(() => j);
}

console.log("var callbacks:", varFns[0](), varFns[1](), varFns[2]());
console.log("let callbacks:", letFns[0](), letFns[1](), letFns[2]());`,
  },
  {
    id: 'function-forms-hoisting',
    module: 'module-c',
    title: 'Declarations vs Expressions vs Arrows',
    subtitle:
      'Compare Creation Phase hoisting for function declarations against var/const expressions.',
    code: `console.log(declared(5));

try {
  arrowExpr(5);
} catch (err) {
  console.log("Arrow before init:", err.message);
}

function declared(x) {
  return x + 1;
}

const arrowExpr = (x) => x + 1;
console.log("Arrow after init:", arrowExpr(5));`,
  },

  // Module B Presets (8 interactive experiments + GC reachability)
  {
    id: 'primitive-assignment',
    module: 'module-b',
    title: '1. Primitive Assignment (Copy by Value)',
    subtitle:
      'Primitives live directly in variable bindings; reassigning a copy leaves the original untouched.',
    code: `let a = 42;
let b = a;
b = 99;

console.log("a =", a, "b =", b);`,
  },
  {
    id: 'shared-user-mutation',
    module: 'module-b',
    title: '2. Object Assignment & Nested Mutation',
    subtitle:
      'Both user1 and user2 reference the same Heap object. Mutating user2.address.city changes user1 too.',
    code: `const user1 = {
  name: "John",
  address: {
    city: "Surat"
  }
};

const user2 = user1;
user2.address.city = "Mumbai";

console.log("user1 city:", user1.address.city);
console.log("same ref?", user1 === user2);`,
  },
  {
    id: 'shallow-copy-spread',
    module: 'module-b',
    title: '3. Shallow Copy with Spread ({ ... })',
    subtitle:
      'Top-level keys get a fresh Heap object, while nested address remains a shared Heap reference.',
    code: `const original = {
  name: "John",
  address: { city: "Surat" }
};

const shallow = { ...original };
shallow.name = "Asha";
shallow.address.city = "Mumbai";

console.log("original:", original.name, original.address.city);
console.log("same top?", original === shallow, "same nested?", original.address === shallow.address);`,
  },
  {
    id: 'shallow-copy-assign',
    module: 'module-b',
    title: '4. Shallow Copy with Object.assign()',
    subtitle:
      'Object.assign mutates the target object and copies top-level pointers just like object spread.',
    code: `const defaults = { theme: "dark", flags: { beta: false } };
const userConfig = Object.assign({}, defaults);

userConfig.theme = "light";
userConfig.flags.beta = true;

console.log("defaults.theme:", defaults.theme);
console.log("defaults.flags.beta:", defaults.flags.beta);`,
  },
  {
    id: 'structured-clone-deep',
    module: 'module-b',
    title: '5. Deep Copy with structuredClone()',
    subtitle:
      'Every nested object allocates a brand-new Heap node—mutations stay 100% isolated.',
    code: `const original = {
  name: "John",
  address: { city: "Surat" }
};

const deepCopy = structuredClone(original);
deepCopy.address.city = "Mumbai";

console.log("original city:", original.address.city);
console.log("deepCopy city:", deepCopy.address.city);
console.log("same nested ref?", original.address === deepCopy.address);`,
  },
  {
    id: 'nested-object-mutation',
    module: 'module-b',
    title: '6. Fixing Nested Mutation Immutably',
    subtitle:
      'Copy every level along the modified path so original state references remain intact.',
    code: `const state = {
  user: { name: "John", address: { city: "Surat" } }
};

const nextState = {
  ...state,
  user: {
    ...state.user,
    address: { ...state.user.address, city: "Mumbai" }
  }
};

console.log("old:", state.user.address.city);
console.log("new:", nextState.user.address.city);
console.log("unchanged ref?", state !== nextState && state.user !== nextState.user);`,
  },
  {
    id: 'reference-comparison',
    module: 'module-b',
    title: '7. Reference Comparison (===)',
    subtitle:
      'Identical properties on separate Heap allocations still evaluate false under strict equality.',
    code: `const itemA = { id: 1, tag: "js" };
const itemB = { id: 1, tag: "js" };
const aliasA = itemA;

console.log("itemA === itemB:", itemA === itemB);
console.log("itemA === aliasA:", itemA === aliasA);`,
  },
  {
    id: 'function-argument-behavior',
    module: 'module-b',
    title: '8. Function Argument Behavior (Pass-by-Value)',
    subtitle:
      'Property mutation affects the caller’s Heap object, whereas parameter reassignment only rebinds the local slot.',
    code: `function updateProfile(profile) {
  profile.role = "Senior";
  profile = { role: "Replaced Locally" };
  console.log("inside fn:", profile.role);
}

let dev = { role: "Junior" };
updateProfile(dev);
console.log("outside fn:", dev.role);`,
  },
  {
    id: 'gc-reachability',
    module: 'module-b',
    title: 'Garbage Collection: Reachability & Mark-and-Sweep',
    subtitle:
      'Watch Heap nodes remain reachable while referenced and become unreachable once all root paths are dropped.',
    code: `let primary = { cache: { size: 128 } };
let backup = primary.cache;

// Drop primary: nested cache stays reachable via backup!
primary = null;
console.log("backup still reachable:", backup.size);

// Drop final reference: cache becomes unreachable
backup = null;`,
  },

  // Stage 2-4 Foundational Step Presets (Conditionals, Loops, Array Heap)
  {
    id: 'control-flow-branching',
    module: 'module-a',
    title: 'Conditionals: Tracing Branch Execution',
    subtitle:
      'Step through an if / else-if / else chain to see only the matching branch execute.',
    code: `const score = 78;
let grade = "C";

if (score >= 90) {
  grade = "A";
} else if (score >= 75) {
  grade = "B";
} else {
  grade = "Retry";
}

console.log("Score:", score, "Grade:", grade);`,
  },
  {
    id: 'for-loop-accumulation',
    module: 'module-a',
    title: 'Loops: Tracing Counter & Accumulator',
    subtitle:
      'Inspect how a for-loop updates its counter i and accumulates total on every iteration.',
    code: `const prices = [120, 80, 50];
let total = 0;

for (let i = 0; i < prices.length; i = i + 1) {
  total = total + prices[i];
  console.log("Step", i, "running total:", total);
}

console.log("Final total:", total);`,
  },
  {
    id: 'array-heap-references',
    module: 'module-b',
    title: 'Arrays in Heap: Shared Alias vs Slice Copy',
    subtitle:
      'Compare aliasing two variables to one array versus creating a new top-level array copy with slice().',
    code: `const cart = ["Book", "Pen"];
const aliasCart = cart;
const copiedCart = cart.slice();

aliasCart.push("Notebook");
copiedCart.push("Eraser");

console.log("cart:", cart.length, "copied:", copiedCart.length);`,
  },
];

export function getPresetById(id: string): ExecutionPreset {
  return (
    EXECUTION_PRESETS.find((preset) => preset.id === id) ??
    EXECUTION_PRESETS[0]
  );
}
