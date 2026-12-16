import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { PaymentBreakdown } from './PaymentBreakdown';

vi.mock('recharts', async () => {
  const React = await import('react');
  return {
    Cell: () => null,
    Pie: ({ children }: { children?: ReactNode }) => React.createElement('div', null, children),
    PieChart: ({ children }: { children?: ReactNode }) => React.createElement('div', null, children),
    ResponsiveContainer: ({ children }: { children?: ReactNode }) => React.createElement('div', null, children),
    Tooltip: () => null,
  };
});

describe('PaymentBreakdown', () => {
  it('shows accessible chart description and textual principal and interest totals', () => {
    render(<PaymentBreakdown result={{
      monthlyEmi: 20516.53,
      principalAmount: 1_000_000,
      totalInterest: 230991.88,
      totalPayment: 1230991.88,
      currency: 'INR',
    }} />);

    expect(screen.getByRole('img', { name: /81.2 percent principal and 18.8 percent interest/i })).toBeInTheDocument();
    expect(screen.getByText('₹10,00,000.00')).toBeVisible();
    expect(screen.getByText('₹2,30,991.88')).toBeVisible();
    expect(screen.getByText('81.2% of total payment')).toBeVisible();
    expect(screen.getByText('18.8% of total payment')).toBeVisible();
  });
});
