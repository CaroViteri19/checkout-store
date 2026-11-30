// Resultado simple para los casos de uso (Railway Oriented Programming).
// Cada paso devuelve ok o fail; si algo falla, se corta el camino y se devuelve el error.

export type ErrorCode = 'NOT_FOUND' | 'OUT_OF_STOCK' | 'PAYMENT_ERROR';

export interface AppError {
  code: ErrorCode;
  message: string;
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: AppError };

export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function fail<T>(code: ErrorCode, message: string): Result<T> {
  return { ok: false, error: { code, message } };
}
