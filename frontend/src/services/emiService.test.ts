import axios, { AxiosError, AxiosHeaders } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from './apiClient';
import { calculateEmi, getApiErrorMessage } from './emiService';

describe('emiService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('posts to the centralized API route with the supplied cancellation signal', async () => {
    const result = { monthlyEmi: 1000, principalAmount: 1000, totalInterest: 0, totalPayment: 1000, currency: 'INR' as const };
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: result });
    const controller = new AbortController();
    const payload = { loanAmount: 1000, annualInterestRate: 0, tenureMonths: 1 };
    await expect(calculateEmi(payload, controller.signal)).resolves.toEqual(result);
    expect(post).toHaveBeenCalledWith('/v1/emi/calculate', payload, { signal: controller.signal });
  });

  it('uses field validation detail from a backend response', () => {
    const error = new AxiosError('Request failed');
    error.response = {
      data: { message: 'Request validation failed', details: { loanAmount: 'Loan amount must be at least 1000' } },
      status: 400,
      statusText: 'Bad Request',
      headers: {},
      config: { headers: new AxiosHeaders() },
    };
    expect(getApiErrorMessage(error)).toBe('Loan amount must be at least 1000');
  });

  it('handles backend messages, network errors and unknown failures safely', () => {
    const backendError = new AxiosError('Request failed');
    backendError.response = { data: { message: 'Request body is malformed' }, status: 400, statusText: 'Bad Request', headers: {}, config: { headers: new AxiosHeaders() } };
    expect(getApiErrorMessage(backendError)).toBe('Request body is malformed');
    const networkError = new AxiosError('Network Error');
    networkError.request = {};
    expect(getApiErrorMessage(networkError)).toMatch(/could not reach/i);
    expect(getApiErrorMessage(new Error('private detail'))).toMatch(/could not calculate/i);
    expect(axios.isAxiosError(networkError)).toBe(true);
  });
});
