import { useCallback, useEffect, useRef, useState } from 'react';
import type { EmiRequest, EmiResult } from '../types/emi';
import { calculateEmi, getApiErrorMessage } from '../services/emiService';
import { validateInputs } from '../utils/validation';

export function useEmiCalculation(values: EmiRequest) {
  const [result, setResult] = useState<EmiResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestNumber = useRef(0);

  const calculate = useCallback(async (signal?: AbortSignal) => {
    const current = ++requestNumber.current;
    const errors = validateInputs(values);
    if (Object.keys(errors).length > 0) {
      setResult(null);
      setLoading(false);
      setError('Review the highlighted values to continue.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await calculateEmi(values, signal);
      if (current === requestNumber.current && !signal?.aborted) setResult(data);
    } catch (cause) {
      if (current === requestNumber.current && !signal?.aborted) setError(getApiErrorMessage(cause));
    } finally {
      if (current === requestNumber.current) setLoading(false);
    }
  }, [values]);

  useEffect(() => {
    const controller = new AbortController();
    setResult(null);
    setError(null);
    setLoading(false);
    const timer = window.setTimeout(() => void calculate(controller.signal), 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
      requestNumber.current += 1;
    };
  }, [calculate]);

  return { result, loading, error };
}
