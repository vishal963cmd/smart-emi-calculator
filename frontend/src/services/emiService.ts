import axios from 'axios';
import { apiClient } from './apiClient';
import type { ApiErrorResponse, EmiRequest, EmiResult } from '../types/emi';

export async function calculateEmi(payload: EmiRequest, signal?: AbortSignal): Promise<EmiResult> {
  const response = await apiClient.post<EmiResult>('/v1/emi/calculate', payload, { signal });
  return response.data;
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (error.response?.data?.details) {
      const firstDetail = Object.values(error.response.data.details)[0];
      if (firstDetail) return firstDetail;
    }
    if (error.response?.data?.message) return error.response.data.message;
    if (error.request) return 'We could not reach the calculator service. Check your connection and try again.';
  }
  return 'We could not calculate your estimate. Please try again.';
}
