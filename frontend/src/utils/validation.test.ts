import { describe, expect, it } from 'vitest';
import { validateInputs } from './validation';

describe('validateInputs', () => {
  it('accepts the default values and zero interest', () => {
    expect(validateInputs({ loanAmount: 1_000_000, annualInterestRate: 0, tenureMonths: 60 })).toEqual({});
  });

  it('rejects loan amounts outside the inclusive range and non-finite values', () => {
    expect(validateInputs({ loanAmount: 999, annualInterestRate: 8, tenureMonths: 1 }).loanAmount).toMatch(/₹1,000/);
    expect(validateInputs({ loanAmount: 100_000_001, annualInterestRate: 8, tenureMonths: 1 }).loanAmount).toBeTruthy();
    expect(validateInputs({ loanAmount: Number.NaN, annualInterestRate: 8, tenureMonths: 1 }).loanAmount).toBeTruthy();
    expect(validateInputs({ loanAmount: Number.POSITIVE_INFINITY, annualInterestRate: 8, tenureMonths: 1 }).loanAmount).toBeTruthy();
  });

  it('rejects rates above maximum and tenure that is non-integral or outside bounds', () => {
    expect(validateInputs({ loanAmount: 1000, annualInterestRate: 36.1, tenureMonths: 1 }).annualInterestRate).toBeTruthy();
    expect(validateInputs({ loanAmount: 1000, annualInterestRate: 8, tenureMonths: 1.5 }).tenureMonths).toBeTruthy();
    expect(validateInputs({ loanAmount: 1000, annualInterestRate: 8, tenureMonths: 361 }).tenureMonths).toBeTruthy();
    expect(validateInputs({ loanAmount: 1000, annualInterestRate: -0.1, tenureMonths: 0 }).tenureMonths).toBeTruthy();
  });
});
