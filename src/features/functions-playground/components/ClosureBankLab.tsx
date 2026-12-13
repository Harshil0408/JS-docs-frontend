'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Lock,
  PlusCircle,
  ShieldAlert,
  Wallet,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  createBankAccount,
  type BankTransaction,
  type ClosureBankAccount,
} from '@/features/functions-playground/lib/functional-engines';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { cn } from '@/lib/utils/cn';

interface ClosureBankLabProps {
  topicId: string;
  labTitle: string;
}

export function ClosureBankLab({ topicId, labTitle }: ClosureBankLabProps) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [ownerInput, setOwnerInput] = useState('Asha');
  const [initialInput, setInitialInput] = useState('1000');
  const [amountInput, setAmountInput] = useState('250');

  const accountRef = useRef<ClosureBankAccount>(createBankAccount('Asha', 1000));
  const [accountId, setAccountId] = useState(1);
  const [balance, setBalance] = useState(1000);
  const [owner, setOwner] = useState('Asha');
  const [history, setHistory] = useState<BankTransaction[]>([
    {
      id: 'tx_1',
      type: 'open',
      amount: 1000,
      balanceAfter: 1000,
      note: 'Account opened for Asha',
    },
  ]);
  const [activeOperation, setActiveOperation] = useState<string>(
    'createBankAccount("Asha", 1000) returned & popped off Call Stack'
  );
  const [lastFeedback, setLastFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [tamperReport, setTamperReport] = useState<string | null>(null);

  const syncState = (
    targetAccount: ClosureBankAccount,
    opLabel: string,
    feedback?: { ok: boolean; text: string }
  ) => {
    setBalance(targetAccount.getBalance());
    setOwner(targetAccount.getOwner());
    setHistory(targetAccount.getHistory());
    setActiveOperation(opLabel);
    if (feedback) setLastFeedback(feedback);
  };

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: history.length - 1,
      totalSteps: Math.max(1, history.length),
      phase: 'closure-retained',
      activeLine: null,
      activeFrameName: 'Global (outer popped)',
      callStackDepth: 1,
      heapObjectCount: 5,
      reachableHeapCount: 5,
      statusNote: activeOperation,
    });
  }, [activeOperation, history.length, labTitle, setTelemetry, topicId]);

  const handleCreateAccount = () => {
    const startBal = Number(initialInput);
    const safeBal = Number.isFinite(startBal) && startBal >= 0 ? startBal : 0;
    const cleanOwner = ownerInput.trim() || 'Developer';
    const nextAccount = createBankAccount(cleanOwner, safeBal);
    accountRef.current = nextAccount;
    setAccountId((id) => id + 1);
    setTamperReport(null);
    syncState(
      nextAccount,
      `createBankAccount("${cleanOwner}", ${safeBal}) finished → outer popped; closure env #${accountId + 1} retained`,
      { ok: true, text: `Created private closure account for ${cleanOwner}.` }
    );
  };

  const handleDeposit = () => {
    const amt = Number(amountInput);
    const res = accountRef.current.deposit(amt);
    syncState(
      accountRef.current,
      `account.deposit(${amt}) accessed captured balance via [[Environment]]`,
      { ok: res.ok, text: res.message }
    );
  };

  const handleWithdraw = () => {
    const amt = Number(amountInput);
    const res = accountRef.current.withdraw(amt);
    syncState(
      accountRef.current,
      `account.withdraw(${amt}) checked & updated captured balance via [[Environment]]`,
      { ok: res.ok, text: res.message }
    );
  };

  const handleCheckBalance = () => {
    const current = accountRef.current.getBalance();
    syncState(
      accountRef.current,
      `account.getBalance() read captured balance → ₹${current}`,
      { ok: true, text: `Current private balance is ₹${current}.` }
    );
  };

  const handleTamperAttempt = () => {
    const obj = accountRef.current as unknown as Record<string, unknown>;
    obj.balance = 999999;
    const realPrivateBalance = accountRef.current.getBalance();
    setTamperReport(
      `Setting account.balance = 999999 only added an unrelated public property on the returned wrapper. Private closure balance is untouched at ₹${realPrivateBalance}!`
    );
    setActiveOperation(
      `Attempted account.balance = 999999 → private closure balance still ₹${realPrivateBalance}`
    );
  };

  const lifecycleStages = useMemo(
    () => [
      {
        step: '1. Outer Invocation',
        detail: `createBankAccount("${owner}", ${history[0]?.amount ?? 0}) pushes frame and allocates private balance & transactions.`,
        active: true,
      },
      {
        step: '2. Inner Methods Created',
        detail:
          'deposit, withdraw, getBalance, getHistory receive [[Environment]] pointing to createBankAccount’s Lexical Environment.',
        active: true,
      },
      {
        step: '3. Outer Frame Popped',
        detail:
          'createBankAccount() returns the public API object and exits the Call Stack—yet its Lexical Environment stays alive!',
        active: true,
      },
      {
        step: '4. Subsequent Calls',
        detail: activeOperation,
        active: history.length > 1 || Boolean(lastFeedback),
      },
    ],
    [activeOperation, history, lastFeedback, owner]
  );

  return (
    <div className="space-y-4">
      {/* Top Grid: Interactive Bank Controls + Closure Memory Diagram */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-3 rounded-md border border-border bg-surface p-3.5">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-accent" />
              <h3 className="text-xs font-semibold text-foreground">
                Private Bank Account Controls
              </h3>
            </div>
            <Badge variant="accent">Env #{accountId}</Badge>
          </div>

          {/* Create Account */}
          <div className="space-y-2 rounded-sm border border-border bg-surface-subtle/40 p-2.5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Instantiate New Closure
            </span>
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={ownerInput}
                onChange={(e) => setOwnerInput(e.target.value)}
                placeholder="Owner name"
                aria-label="Account owner"
              />
              <Input
                type="number"
                value={initialInput}
                onChange={(e) => setInitialInput(e.target.value)}
                placeholder="Initial ₹"
                aria-label="Initial deposit"
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleCreateAccount}
              className="w-full"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Create New Account Closure
            </Button>
          </div>

          {/* Deposit / Withdraw / Check */}
          <div className="space-y-2">
            <label className="block text-[11px] font-medium text-muted-foreground">
              Transaction Amount (₹)
            </label>
            <Input
              type="number"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              aria-label="Transaction amount"
            />
            <div className="grid grid-cols-3 gap-1.5">
              <Button type="button" size="sm" onClick={handleDeposit}>
                Deposit
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleWithdraw}
              >
                Withdraw
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={handleCheckBalance}
              >
                Balance
              </Button>
            </div>
          </div>

          {/* Direct Tamper Proof */}
          <div className="border-t border-border pt-2.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleTamperAttempt}
              className="w-full text-amber-700 dark:text-amber-400"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Test Encapsulation: Try account.balance = 999999
            </Button>
            {tamperReport ? (
              <p className="mt-2 rounded-sm border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] text-amber-800 dark:text-amber-300">
                {tamperReport}
              </p>
            ) : null}
          </div>

          {lastFeedback ? (
            <p
              className={cn(
                'rounded-sm border px-2.5 py-1.5 text-xs',
                lastFeedback.ok
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              )}
            >
              {lastFeedback.text}
            </p>
          ) : null}
        </div>

        {/* Visual Closure Scope & Captured Environment */}
        <div className="lg:col-span-7 space-y-3 rounded-md border border-border bg-surface p-3.5">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-indigo-500" />
              <h3 className="text-xs font-semibold text-foreground">
                Call Stack vs Captured Lexical Environment
              </h3>
            </div>
            <Badge variant="info">Outer Frame Popped · Env Alive</Badge>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {/* Call Stack Status */}
            <div className="rounded-sm border border-border bg-surface-subtle/40 p-2.5 space-y-2">
              <span className="font-mono text-[10px] font-semibold uppercase text-muted-foreground">
                Call Stack
              </span>
              <div className="rounded-sm border border-dashed border-border px-2 py-1.5 font-mono text-[11px] text-muted-foreground line-through">
                createBankAccount() [Popped]
              </div>
              <div className="rounded-sm border border-accent/40 bg-accent/10 px-2 py-1.5 font-mono text-[11px] text-foreground">
                Global (holds account wrapper)
              </div>
            </div>

            {/* Captured Closure Environment */}
            <div className="rounded-sm border border-indigo-500/50 bg-indigo-500/5 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                  Closure [[Environment]] #{accountId}
                </span>
                <Badge variant="info">Retained</Badge>
              </div>
              <div className="space-y-1 font-mono text-[11px]">
                <div className="flex justify-between rounded-xs bg-surface px-2 py-1">
                  <span className="text-muted-foreground">ownerName:</span>
                  <span className="text-foreground">{JSON.stringify(owner)}</span>
                </div>
                <div className="flex justify-between rounded-xs bg-surface px-2 py-1">
                  <span className="text-muted-foreground">let balance:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    ₹{balance}
                  </span>
                </div>
                <div className="flex justify-between rounded-xs bg-surface px-2 py-1">
                  <span className="text-muted-foreground">transactions:</span>
                  <span className="text-foreground">Array({history.length})</span>
                </div>
              </div>
            </div>
          </div>

          {/* Lifecycle Sequence */}
          <div className="space-y-1.5 pt-1">
            {lifecycleStages.map((stage, i) => (
              <div key={stage.step} className="space-y-1">
                <div
                  className={cn(
                    'rounded-sm border px-2.5 py-1.5 text-[11px]',
                    stage.active
                      ? 'border-accent/40 bg-accent/5 text-foreground'
                      : 'border-border bg-surface-subtle/30 text-muted-foreground'
                  )}
                >
                  <span className="font-semibold text-foreground">
                    {stage.step}:{' '}
                  </span>
                  <span>{stage.detail}</span>
                </div>
                {i < lifecycleStages.length - 1 ? (
                  <div className="flex justify-center">
                    <ArrowDown className="h-3 w-3 text-muted-foreground" />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Transaction History Log */}
      <div className="rounded-md border border-border bg-surface p-3.5">
        <div className="mb-2.5 flex items-center justify-between border-b border-border pb-2">
          <h3 className="text-xs font-semibold text-foreground">
            Private Transaction History (Returned via getHistory())
          </h3>
          <span className="font-mono text-[11px] text-muted-foreground">
            {history.length} records
          </span>
        </div>
        <div className="max-h-48 overflow-y-auto divide-y divide-border font-mono text-[11px]">
          {history
            .slice()
            .reverse()
            .map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 py-1.5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Badge
                    variant={
                      tx.type === 'deposit'
                        ? 'success'
                        : tx.type === 'rejected'
                          ? 'danger'
                          : tx.type === 'withdraw'
                            ? 'warning'
                            : 'outline'
                    }
                  >
                    {tx.type}
                  </Badge>
                  <span className="truncate text-foreground">{tx.note}</span>
                </div>
                <span className="shrink-0 text-muted-foreground">
                  Bal: ₹{tx.balanceAfter}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
