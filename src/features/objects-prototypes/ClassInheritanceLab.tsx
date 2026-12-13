'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Box, ChevronRight, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { cn } from '@/lib/utils/cn';

const NEW_STEPS = [
  {
    title: '1. Create a fresh empty object',
    code: 'const instance = {};',
    detail: 'JavaScript allocates a blank object on the Heap.',
  },
  {
    title: '2. Link its prototype',
    code: 'Object.setPrototypeOf(instance, AdminAccount.prototype);',
    detail:
      'Connects instance.__proto__ → AdminAccount.prototype → Account.prototype so methods are shared.',
  },
  {
    title: '3. Run constructor with `this` = instance',
    code: 'AdminAccount.call(instance, "Asha", 2);',
    detail:
      'Calls `super(name)` (setting `this.name = "Asha"`) and then `this.level = 2`.',
  },
  {
    title: '4. Return the new object',
    code: 'return instance;',
    detail:
      'Unless the constructor explicitly returns another object, `new` returns `instance`.',
  },
];

export function ClassInheritanceLab({
  topicId,
  labTitle,
}: {
  topicId: string;
  labTitle: string;
}) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);
  const [viewMode, setViewMode] = useState<'class' | 'constructor'>('class');
  const [stepIdx, setStepIdx] = useState(0);

  const activeStep = NEW_STEPS[stepIdx] ?? NEW_STEPS[0]!;

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: stepIdx,
      totalSteps: NEW_STEPS.length,
      phase: 'new-operator',
      activeLine: null,
      activeFrameName: activeStep.title,
      callStackDepth: 1,
      heapObjectCount: 3,
      reachableHeapCount: 3,
      statusNote: activeStep.detail,
    });
  }, [activeStep.detail, activeStep.title, labTitle, setTelemetry, stepIdx, topicId]);

  return (
    <section className="rounded-md border border-border bg-surface p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Box className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold text-foreground">
              How Constructors, Classes &amp; Static Methods Work
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            ES6 classes compile down to constructor functions plus prototype links.
          </p>
        </div>

        <div className="flex gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={viewMode === 'class' ? 'default' : 'outline'}
            onClick={() => setViewMode('class')}
            className="h-7 text-[11px]"
          >
            Modern class Syntax
          </Button>
          <Button
            type="button"
            size="sm"
            variant={viewMode === 'constructor' ? 'default' : 'outline'}
            onClick={() => setViewMode('constructor')}
            className="h-7 text-[11px]"
          >
            Under-the-Hood Function
          </Button>
        </div>
      </div>

      {/* Code Comparison */}
      <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-3 font-mono text-xs leading-relaxed text-foreground">
        <code>
          {viewMode === 'class'
            ? `class Account {
  constructor(name) { this.name = name; } // Own field per instance
  greet() { return "Hi " + this.name; }   // Shared on Account.prototype
  static isAccount(x) { return x instanceof Account; } // On Account class itself
}

class AdminAccount extends Account {
  constructor(name, level) {
    super(name);       // Calls Account constructor first!
    this.level = level;
  }
}`
            : `function Account(name) {
  this.name = name;
}
Account.prototype.greet = function() {
  return "Hi " + this.name;
};
Account.isAccount = function(x) {
  return x instanceof Account;
};

function AdminAccount(name, level) {
  Account.call(this, name);
  this.level = level;
}
Object.setPrototypeOf(AdminAccount.prototype, Account.prototype);`}
        </code>
      </pre>

      {/* Step-by-step new operator stepper */}
      <div className="rounded-md border border-border bg-surface-subtle/40 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">
            What `new AdminAccount(&quot;Asha&quot;, 2)` Does Internally
          </span>
          <div className="flex gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setStepIdx(0)}
              className="h-7 text-[11px]"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setStepIdx((i) => (i + 1) % NEW_STEPS.length)}
              className="h-7 text-[11px]"
            >
              Next Step <ChevronRight className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {NEW_STEPS.map((st, idx) => (
            <button
              key={st.title}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={cn(
                'rounded-sm border p-2.5 text-left text-xs transition-colors cursor-pointer space-y-1',
                idx === stepIdx
                  ? 'border-accent bg-accent/10 text-foreground'
                  : 'border-border bg-surface text-muted-foreground hover:text-foreground'
              )}
            >
              <p className="font-semibold text-foreground">{st.title}</p>
              <p className="font-mono text-[10px] text-accent">{st.code}</p>
              <p className="text-[11px]">{st.detail}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Memory Layout Summary */}
      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-sm border border-border bg-surface-subtle/30 p-3 space-y-1">
          <Badge variant="outline">Instance (asha)</Badge>
          <p className="font-mono text-[11px] text-foreground pt-1">
            name: &quot;Asha&quot;
            <br />
            level: 2
          </p>
          <p className="text-[11px] text-muted-foreground">
            Only data lives per object.
          </p>
        </div>

        <div className="rounded-sm border border-border bg-surface-subtle/30 p-3 space-y-1">
          <div className="flex items-center gap-1">
            <ArrowRight className="h-3 w-3 text-accent" />
            <Badge variant="accent">Class.prototype</Badge>
          </div>
          <p className="font-mono text-[11px] text-foreground pt-1">
            greet() {'{ ... }'}
          </p>
          <p className="text-[11px] text-muted-foreground">
            One shared copy for all users (saves memory!).
          </p>
        </div>

        <div className="rounded-sm border border-border bg-surface-subtle/30 p-3 space-y-1">
          <Badge variant="info">Static (Account itself)</Badge>
          <p className="font-mono text-[11px] text-foreground pt-1">
            Account.isAccount(x)
          </p>
          <p className="text-[11px] text-muted-foreground">
            Called on class, NOT on `asha.isAccount()`.
          </p>
        </div>
      </div>
    </section>
  );
}
