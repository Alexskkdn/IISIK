import { logWarn } from './logger';

export interface RetryOptions {
  retries?: number;
  minTimeout?: number;
  maxTimeout?: number;
  factor?: number;
  onRetry?: (attempt: number, err: unknown) => void;
  retryableErrors?: string[]; // error codes that are retryable (temporary errors)
}

/**
 * Executes fn with exponential backoff retry.
 * Only retries retryable errors (temporary errors like network timeouts, unavailable).
 * Non-retryable errors (validation, not found) are thrown immediately.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  opts: RetryOptions = {},
): Promise<T> {
  const retries = opts.retries ?? 3;
  const minTimeout = opts.minTimeout ?? 200;
  const maxTimeout = opts.maxTimeout ?? 5000;
  const factor = opts.factor ?? 2;
  const retryableErrors = opts.retryableErrors ?? [
    'UNAVAILABLE',
    'DEADLINE_EXCEEDED',
    'INTERNAL',
    'ECONNREFUSED',
    'ETIMEDOUT',
  ];

  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const errCode = (err as any)?.code;
      const isRetryable = retryableErrors.includes(errCode);

      if (!isRetryable || attempt === retries) {
        throw lastErr;
      }

      const delay = Math.min(minTimeout * Math.pow(factor, attempt), maxTimeout);
      opts.onRetry?.(attempt + 1, err);
      logWarn(`retry attempt ${attempt + 1}/${retries} after ${delay}ms`, {
        retry: attempt + 1,
        maxRetries: retries,
        delay,
        errorCode: errCode,
      });
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}

/**
 * Wraps a call with deadline timeout + retry.
 * Passes AbortSignal to fn so gRPC calls can be actually cancelled on timeout.
 */
export async function withTimeoutAndRetry<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  opts: RetryOptions = {},
): Promise<T> {
  return withRetry(
    async () => {
      const controller = new AbortController();
      let timer: ReturnType<typeof setTimeout>;
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => { controller.abort(); reject(Object.assign(new Error(`Operation timed out after ${timeoutMs}ms`), { code: 'DEADLINE_EXCEEDED' })); }, timeoutMs);
      });
      try {
        return await Promise.race([fn(controller.signal), timeout]);
      } finally {
        clearTimeout(timer!);
      }
    },
    opts,
  );
}
