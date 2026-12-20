import { describe, expect, it } from 'vitest';
import { resolveApiBaseUrl } from './apiClient';

describe('resolveApiBaseUrl', () => {
  it('uses the same-origin API proxy for production even if an override is configured', () => {
    expect(resolveApiBaseUrl(true, 'https://smart-emi-calculator.onrender.com/api')).toBe('/api');
  });

  it('uses a configured base URL during development', () => {
    expect(resolveApiBaseUrl(false, 'http://localhost:9000/api')).toBe('http://localhost:9000/api');
  });

  it('falls back to the same-origin API path when no override is set', () => {
    expect(resolveApiBaseUrl(false)).toBe('/api');
  });
});
