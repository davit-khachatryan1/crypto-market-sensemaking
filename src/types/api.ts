export type ApiErrorKind = 'rate-limited' | 'network' | 'parse' | 'unknown';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;

  constructor(message: string, kind: ApiErrorKind, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}

export function isApiError(err: unknown): err is ApiError {
  return err instanceof ApiError;
}

export function isRateLimited(err: unknown): boolean {
  return isApiError(err) && err.kind === 'rate-limited';
}
