export interface BankTransaction {
  id: string;
  type: 'open' | 'deposit' | 'withdraw' | 'rejected';
  amount: number;
  balanceAfter: number;
  note: string;
}

export interface ClosureBankAccount {
  getOwner: () => string;
  getBalance: () => number;
  deposit: (amount: number) => { ok: boolean; balance: number; message: string };
  withdraw: (amount: number) => { ok: boolean; balance: number; message: string };
  getHistory: () => BankTransaction[];
}

export function createBankAccount(ownerName: string, initialDeposit: number): ClosureBankAccount {
  let balance = Math.max(0, initialDeposit);
  const transactions: BankTransaction[] = [
    {
      id: 'tx_1',
      type: 'open',
      amount: balance,
      balanceAfter: balance,
      note: `Account opened for ${ownerName}`,
    },
  ];

  return {
    getOwner: () => ownerName,
    getBalance: () => balance,
    deposit: (amount: number) => {
      if (!Number.isFinite(amount) || amount <= 0) {
        return {
          ok: false,
          balance,
          message: 'Deposit amount must be greater than 0.',
        };
      }
      balance = Number((balance + amount).toFixed(2));
      transactions.push({
        id: `tx_${transactions.length + 1}`,
        type: 'deposit',
        amount,
        balanceAfter: balance,
        note: `Deposited ₹${amount}`,
      });
      return { ok: true, balance, message: `Deposited ₹${amount}.` };
    },
    withdraw: (amount: number) => {
      if (!Number.isFinite(amount) || amount <= 0) {
        return {
          ok: false,
          balance,
          message: 'Withdrawal amount must be greater than 0.',
        };
      }
      if (amount > balance) {
        transactions.push({
          id: `tx_${transactions.length + 1}`,
          type: 'rejected',
          amount,
          balanceAfter: balance,
          note: `Rejected withdrawal ₹${amount} (insufficient balance)`,
        });
        return {
          ok: false,
          balance,
          message: `Insufficient funds (available ₹${balance}).`,
        };
      }
      balance = Number((balance - amount).toFixed(2));
      transactions.push({
        id: `tx_${transactions.length + 1}`,
        type: 'withdraw',
        amount,
        balanceAfter: balance,
        note: `Withdrew ₹${amount}`,
      });
      return { ok: true, balance, message: `Withdrew ₹${amount}.` };
    },
    getHistory: () => transactions.map((tx) => ({ ...tx })),
  };
}

export interface PriceBreakdown {
  basePrice: number;
  quantity: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  finalTotal: number;
}

export function calculatePriceNormal(
  basePrice: number,
  taxPercent: number,
  discountPercent: number,
  quantity: number
): PriceBreakdown {
  const safeQty = Math.max(1, quantity);
  const subtotal = Number((basePrice * safeQty).toFixed(2));
  const discountAmount = Number(((subtotal * discountPercent) / 100).toFixed(2));
  const afterDiscount = subtotal - discountAmount;
  const taxAmount = Number(((afterDiscount * taxPercent) / 100).toFixed(2));
  const finalTotal = Number((afterDiscount + taxAmount).toFixed(2));

  return {
    basePrice,
    quantity: safeQty,
    subtotal,
    discountPercent,
    discountAmount,
    taxPercent,
    taxAmount,
    finalTotal,
  };
}

export const curriedPriceCalculator =
  (taxPercent: number) =>
  (discountPercent: number) =>
  (basePrice: number) =>
  (quantity: number): PriceBreakdown =>
    calculatePriceNormal(basePrice, taxPercent, discountPercent, quantity);

export interface RawUserInput {
  rawName: string;
  email: string;
  birthYear: number;
}

export interface CompositionStageOutput {
  stage: string;
  description: string;
  output: Record<string, unknown>;
}

export function pipe<T>(...fns: Array<(val: T) => T>): (initial: T) => T {
  return (initial: T) => fns.reduce((acc, fn) => fn(acc), initial);
}

export function runUserCompositionPipeline(
  input: RawUserInput,
  referenceYear = 2026
): {
  stages: CompositionStageOutput[];
  finalUser: Record<string, unknown>;
} {
  interface PipelineState extends Record<string, unknown> {
    rawName: string;
    email: string;
    birthYear: number;
    normalizedName?: string;
    emailValid?: boolean;
    age?: number;
  }

  const stages: CompositionStageOutput[] = [];

  const normalizeName = (data: PipelineState): PipelineState => {
    const cleaned = data.rawName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');
    const next = { ...data, normalizedName: cleaned };
    stages.push({
      stage: '1. normalizeName',
      description: 'Trim outer whitespace & convert words to Title Case',
      output: next,
    });
    return next;
  };

  const validateEmail = (data: PipelineState): PipelineState => {
    const normalizedEmail = data.email.trim().toLowerCase();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
    const next = {
      ...data,
      email: normalizedEmail,
      emailValid: isValid,
    };
    stages.push({
      stage: '2. validateEmail',
      description: 'Lowercase & validate email syntax',
      output: next,
    });
    return next;
  };

  const calculateAge = (data: PipelineState): PipelineState => {
    const computedAge = Math.max(0, referenceYear - data.birthYear);
    const next = { ...data, age: computedAge };
    stages.push({
      stage: '3. calculateAge',
      description: `Compute age relative to ${referenceYear}`,
      output: next,
    });
    return next;
  };

  const finalizeUser = (data: PipelineState): PipelineState => {
    const finalObj = {
      fullName: data.normalizedName ?? '',
      email: data.email,
      emailStatus: data.emailValid ? 'verified-syntax' : 'invalid-syntax',
      age: data.age ?? 0,
    };
    stages.push({
      stage: '4. buildFinalUser',
      description: 'Shape clean domain DTO without intermediate raw fields',
      output: finalObj,
    });
    return finalObj as unknown as PipelineState;
  };

  const pipeline = pipe<PipelineState>(
    normalizeName,
    validateEmail,
    calculateAge,
    finalizeUser
  );

  const finalUser = pipeline({ ...input });
  return { stages, finalUser };
}
