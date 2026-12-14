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

function bodyParserErrorType(err: unknown): string | undefined {
  if (!err || typeof err !== 'object' || !('type' in err)) return undefined;
  return typeof (err as { type?: unknown }).type === 'string'
    ? (err as { type: string }).type
    : undefined;
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response<ApiErrorResponse>,
  _next: NextFunction,
) {
  const isHttpError = err instanceof HttpError;
  const parserType = bodyParserErrorType(err);
  const parserError = parserType === 'entity.parse.failed' || parserType === 'entity.too.large';
  const status = isHttpError
    ? err.status
    : parserType === 'entity.too.large'
      ? 413
      : parserType === 'entity.parse.failed'
        ? 400
        : 500;
  const code = isHttpError
    ? err.code
    : parserType === 'entity.too.large'
      ? 'PAYLOAD_TOO_LARGE'
      : parserType === 'entity.parse.failed'
        ? 'INVALID_JSON'
        : 'INTERNAL_SERVER_ERROR';
  const message = isHttpError
    ? err.message
    : parserType === 'entity.too.large'
      ? 'The request body exceeds the allowed size.'
      : parserType === 'entity.parse.failed'
        ? 'The request body must contain valid JSON.'
        : 'An unexpected error occurred.';
  const requestId = res.getHeader('X-Request-Id');

  // Do not log raw exception messages, request bodies, tokens, or user data.
  console.error(
    JSON.stringify({
      level: 'error',
      event: 'http_error',
      requestId: typeof requestId === 'string' ? requestId : undefined,
      code,
      status,
      parserError,
    }),
  );

  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json({
    error: {
      code,
      message,
      ...(isHttpError && err.details ? { details: err.details } : {}),
    },
  });
}
