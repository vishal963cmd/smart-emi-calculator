type LogContext = Record<string, unknown>;

const isProduction = import.meta.env.PROD;
const sensitiveKey = /amount|income|account|password|token|financial|loan|principal|interest|rate|tenure|emi|payment|currency/i;

function sanitize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sanitize);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, nested]) => [key, sensitiveKey.test(key) ? '[REDACTED]' : sanitize(nested)]));
  }
  return value;
}

function emit(level: 'info' | 'warn' | 'error' | 'debug', message: string, context?: LogContext) {
  if (level === 'debug' && isProduction) return;
  const safeContext = context ? sanitize(context) as LogContext : undefined;
  const method = level === 'debug' ? 'debug' : level;
  console[method](`[SmartEMI] ${message}`, ...(safeContext ? [safeContext] : []));
}

export const logger = {
  info: (message: string, context?: LogContext) => emit('info', message, context),
  warn: (message: string, context?: LogContext) => emit('warn', message, context),
  error: (message: string, context?: LogContext) => emit('error', message, context),
  debug: (message: string, context?: LogContext) => emit('debug', message, context),
};
