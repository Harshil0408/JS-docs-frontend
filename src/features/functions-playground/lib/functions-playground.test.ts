import { describe, expect, it } from 'vitest';
import {
  calculatePriceNormal,
  createBankAccount,
  curriedPriceCalculator,
  runUserCompositionPipeline,
} from '@/features/functions-playground/lib/functional-engines';
import {
  myEvery,
  myFilter,
  myFind,
  myForEach,
  myMap,
  myReduce,
  mySome,
} from '@/features/functions-playground/lib/hof-implementations';

describe('Module C Functional Programming Engines', () => {
  it('encapsulates bank balance and history in closure bank account', () => {
    const acct = createBankAccount('Asha', 1000);
    expect(acct.getBalance()).toBe(1000);

    const dep = acct.deposit(500);
    expect(dep).toEqual({ ok: true, balance: 1500, message: 'Deposited ₹500.' });

    const failWithdraw = acct.withdraw(2000);
    expect(failWithdraw.ok).toBe(false);
    expect(acct.getBalance()).toBe(1500);

    const okWithdraw = acct.withdraw(300);
    expect(okWithdraw.balance).toBe(1200);
    expect(acct.getHistory().length).toBe(4);
  });

  it('matches normal vs curried price breakdown accurately', () => {
    const normal = calculatePriceNormal(1000, 18, 10, 2);
    const curried = curriedPriceCalculator(18)(10)(1000)(2);
    expect(curried).toEqual(normal);
    expect(curried.subtotal).toBe(2000);
    expect(curried.discountAmount).toBe(200);
    expect(curried.taxAmount).toBe(324);
    expect(curried.finalTotal).toBe(2124);
  });

  it('executes user data composition pipeline stage by stage', () => {
    const res = runUserCompositionPipeline(
      {
        rawName: '  asha   patel ',
        email: 'ASHA@EXAMPLE.COM ',
        birthYear: 1998,
      },
      2026
    );
    expect(res.stages.length).toBe(4);
    expect(res.finalUser).toEqual({
      fullName: 'Asha Patel',
      email: 'asha@example.com',
      emailStatus: 'verified-syntax',
      age: 28,
    });
  });

  it('implements custom HOF utilities accurately', () => {
    const nums = [2, 5, 8, 12];
    expect(myMap(nums, (n) => n * 2)).toEqual([4, 10, 16, 24]);
    expect(myFilter(nums, (n) => n >= 8)).toEqual([8, 12]);
    expect(myReduce(nums, (acc, n) => acc + n, 0)).toBe(27);
    expect(myFind(nums, (n) => n > 5)).toBe(8);
    expect(mySome(nums, (n) => n === 12)).toBe(true);
    expect(myEvery(nums, (n) => n > 0)).toBe(true);

    const visited: number[] = [];
    myForEach(nums, (n) => visited.push(n));
    expect(visited).toEqual(nums);
  });
});
