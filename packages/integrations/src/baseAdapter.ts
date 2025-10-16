import pRetry from 'p-retry';

export interface AdapterRequest<T> {
  execute: () => Promise<T>;
  onFailedAttempt?: (error: pRetry.FailedAttemptError) => void;
}

export async function withBackoff<T>({ execute, onFailedAttempt }: AdapterRequest<T>): Promise<T> {
  return pRetry(execute, {
    retries: 3,
    factor: 2,
    onFailedAttempt,
  });
}
