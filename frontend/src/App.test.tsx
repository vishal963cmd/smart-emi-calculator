import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import App from './App';
import type { EmiResult } from './types/emi';

vi.mock('./services/emiService', () => ({
  calculateEmi: vi.fn(),
  getApiErrorMessage: vi.fn((cause: unknown) => cause instanceof Error ? cause.message : 'Service unavailable'),
}));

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

import { calculateEmi } from './services/emiService';

const estimate: EmiResult = {
  monthlyEmi: 20516.53,
  principalAmount: 1_000_000,
  totalInterest: 230991.88,
  totalPayment: 1230991.88,
  currency: 'INR',
};

describe('Smart EMI Calculator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(calculateEmi).mockResolvedValue(estimate);
  });

  it('renders the calculator, accessible inputs, defaults and server estimate', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Plan your monthly EMI' })).toBeVisible();
    expect(screen.getByRole('spinbutton', { name: 'Loan amount' })).toHaveValue(1_000_000);
    expect(screen.getByRole('spinbutton', { name: 'Annual interest rate' })).toHaveValue(8.5);
    expect(screen.getByRole('spinbutton', { name: 'Loan tenure' })).toHaveValue(60);
    expect(await screen.findByText('₹20,516.53')).toBeVisible();
    expect(await screen.findByText('81.2% of total payment')).toBeInTheDocument();
    expect(screen.getByText('18.8% of total payment')).toBeInTheDocument();
  });

  it('synchronizes a numeric input with its slider and recalculates', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('₹20,516.53');
    await user.clear(screen.getByRole('spinbutton', { name: 'Loan amount' }));
    await user.type(screen.getByRole('spinbutton', { name: 'Loan amount' }), '1200000');
    await waitFor(() => expect(screen.getByRole('slider', { name: 'Loan amount slider' })).toHaveValue('1200000'));
    await waitFor(() => expect(calculateEmi).toHaveBeenLastCalledWith(
      { loanAmount: 1_200_000, annualInterestRate: 8.5, tenureMonths: 60 }, expect.any(AbortSignal),
    ));
  });

  it('synchronizes slider interaction to the matching input', async () => {
    render(<App />);
    await screen.findByText('₹20,516.53');
    fireEvent.change(screen.getByRole('slider', { name: 'Annual interest rate slider' }), { target: { value: '9.2' } });
    expect(screen.getByRole('spinbutton', { name: 'Annual interest rate' })).toHaveValue(9.2);
    await waitFor(() => expect(calculateEmi).toHaveBeenLastCalledWith(
      { loanAmount: 1_000_000, annualInterestRate: 9.2, tenureMonths: 60 }, expect.any(AbortSignal),
    ));
  });

  it('supports zero interest and displays tenure in years and months', async () => {
    render(<App />);
    await screen.findByText('₹20,516.53');
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Annual interest rate' }), { target: { value: '0' } });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Loan tenure' }), { target: { value: '25' } });
    expect(screen.getAllByText('2 years 1 month')).toHaveLength(2);
    await waitFor(() => expect(calculateEmi).toHaveBeenLastCalledWith(
      { loanAmount: 1_000_000, annualInterestRate: 0, tenureMonths: 25 }, expect.any(AbortSignal),
    ));
  });

  it('shows inline validation and avoids an invalid API request', async () => {
    render(<App />);
    await screen.findByText('₹20,516.53');
    const callCount = vi.mocked(calculateEmi).mock.calls.length;
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Loan amount' }), { target: { value: '500' } });
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a loan amount from ₹1,000 to ₹10,00,00,000.');
    await new Promise((resolve) => setTimeout(resolve, 350));
    expect(calculateEmi).toHaveBeenCalledTimes(callCount);
  });

  it('resets all fields to the assessment defaults', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('₹20,516.53');
    await user.clear(screen.getByRole('spinbutton', { name: 'Annual interest rate' }));
    await user.type(screen.getByRole('spinbutton', { name: 'Annual interest rate' }), '12');
    await waitFor(() => expect(screen.getByRole('spinbutton', { name: 'Annual interest rate' })).toHaveValue(12));
    await user.click(screen.getByRole('button', { name: /reset/i }));
    expect(screen.getByRole('spinbutton', { name: 'Annual interest rate' })).toHaveValue(8.5);
    expect(screen.getByRole('spinbutton', { name: 'Loan amount' })).toHaveValue(1_000_000);
  });

  it('shows a backend error without exposing implementation details', async () => {
    vi.mocked(calculateEmi).mockResolvedValueOnce(estimate).mockRejectedValueOnce(new Error('Service unavailable'));
    render(<App />);
    await screen.findByText('₹20,516.53');
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Annual interest rate' }), { target: { value: '10' } });
    expect(await screen.findByRole('alert')).toHaveTextContent('Service unavailable');
    expect(screen.queryByText(/stack|exception|trace/i)).not.toBeInTheDocument();
  });

  it('shows a loading state while the backend is responding', async () => {
    vi.mocked(calculateEmi).mockImplementation(() => new Promise(() => undefined));
    render(<App />);
    expect(await screen.findByRole('status', { name: 'Calculating your EMI' })).toBeInTheDocument();
  });

  it('keeps the latest response when requests overlap', async () => {
    const pending: Array<(value: EmiResult) => void> = [];
    vi.mocked(calculateEmi).mockImplementation(() => new Promise((resolve) => pending.push(resolve)));
    render(<App />);
    await waitFor(() => expect(pending).toHaveLength(1));
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Annual interest rate' }), { target: { value: '9' } });
    await waitFor(() => expect(pending).toHaveLength(2));
    pending[1]({ ...estimate, monthlyEmi: 21000 });
    await screen.findByText('₹21,000.00');
    pending[0](estimate);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(screen.getByText('₹21,000.00')).toBeVisible();
  });
});
