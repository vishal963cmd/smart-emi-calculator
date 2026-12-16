import type { EmiRequest } from '../types/emi';

export const DEFAULT_VALUES: EmiRequest = {
  loanAmount: 1_000_000,
  annualInterestRate: 8.5,
  tenureMonths: 60,
};

export const LIMITS = {
  loanAmount: { min: 1_000, max: 100_000_000, step: 1_000 },
  annualInterestRate: { min: 0, max: 36, step: 0.1 },
  tenureMonths: { min: 1, max: 360, step: 1 },
} as const;
