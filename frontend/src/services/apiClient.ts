import axios from 'axios';

export function resolveApiBaseUrl(isProduction: boolean, configuredBaseUrl?: string): string {
  return isProduction ? '/api' : configuredBaseUrl || '/api';
}

export const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(import.meta.env.PROD, import.meta.env.VITE_API_BASE_URL),
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});
