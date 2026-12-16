import { describe, expect, it } from 'vitest';
import { formatCurrency, formatIndianNumber, formatTenure } from './formatting';

describe('formatting', () => {
  it('uses Indian digit grouping and INR currency', () => {
    expect(formatCurrency(1234567.8)).toBe('₹12,34,567.80');
    expect(formatIndianNumber(10000000)).toBe('1,00,00,000');
  });

  it.each([[1, '1 month'], [12, '1 year'], [25, '2 years 1 month'], [24, '2 years']])(
    'formats %i months as %s', (months, formatted) => expect(formatTenure(months)).toBe(formatted),
  );
});
