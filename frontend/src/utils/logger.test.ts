import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger } from './logger';

describe('logger', () => {
  afterEach(() => vi.restoreAllMocks());

  it('redacts sensitive values, including nested financial context', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    logger.info('calculation.complete', { durationMs: 18, input: { loanAmount: 1_000_000, annualInterestRate: 8.5 }, result: { monthlyEmi: 20000 } });
    expect(info).toHaveBeenCalledWith('[SmartEMI] calculation.complete', {
      durationMs: 18,
      input: { loanAmount: '[REDACTED]', annualInterestRate: '[REDACTED]' },
      result: { monthlyEmi: '[REDACTED]' },
    });
  });

  it('provides the expected log levels', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => undefined);
    logger.warn('service.slow');
    logger.error('service.failed');
    logger.debug('service.retry');
    expect(warn).toHaveBeenCalledOnce();
    expect(error).toHaveBeenCalledOnce();
    expect(debug).toHaveBeenCalledOnce();
  });
});
