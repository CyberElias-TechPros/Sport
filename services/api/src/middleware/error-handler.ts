import type { NextFunction, Request, Response } from 'express';
import type { ApiErrorResponse } from '@sporteefied/types';

export class HttpError extends Error {
  status: number;
  code: string;
  details?: Array<{ field?: string; issue: string }>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Array<{ field?: string; issue: string }>,
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, 'NOT_FOUND', 'The requested resource was not found.'));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response<ApiErrorResponse>,
  _next: NextFunction,
) {
  const isHttpError = err instanceof HttpError;
  const status = isHttpError ? err.status : 500;
  const code = isHttpError ? err.code : 'INTERNAL_SERVER_ERROR';
  const message = isHttpError ? err.message : 'An unexpected error occurred.';

  // Log safely (no secrets). In production this would go to structured logger/Sentry.
  console.error(JSON.stringify({ level: 'error', code, status, message }));

  res.status(status).json({
    error: {
      code,
      message,
      ...(isHttpError && err.details ? { details: err.details } : {}),
    },
  });
}
