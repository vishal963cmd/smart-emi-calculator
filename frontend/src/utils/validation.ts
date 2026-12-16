import { LIMITS } from '../constants/calculator';
import type { EmiRequest } from '../types/emi';

export type CalculatorField = keyof EmiRequest;
export type FieldErrors = Partial<Record<CalculatorField, string>>;

export function validateInputs(values: EmiRequest): FieldErrors {
  const errors: FieldErrors = {};
  if (!Number.isFinite(values.loanAmount) || values.loanAmount < LIMITS.loanAmount.min || values.loanAmount > LIMITS.loanAmount.max) {
    errors.loanAmount = 'Enter a loan amount from ₹1,000 to ₹10,00,00,000.';
  }
  if (!Number.isFinite(values.annualInterestRate) || values.annualInterestRate < LIMITS.annualInterestRate.min || values.annualInterestRate > LIMITS.annualInterestRate.max) {
    errors.annualInterestRate = 'Enter an annual interest rate from 0% to 36%.';
  }
  if (!Number.isInteger(values.tenureMonths) || values.tenureMonths < LIMITS.tenureMonths.min || values.tenureMonths > LIMITS.tenureMonths.max) {
    errors.tenureMonths = 'Enter a loan tenure from 1 to 360 months.';
  }
  return errors;
}
