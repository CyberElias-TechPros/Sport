import { z } from 'zod';

export const uuidSchema = z.string().uuid();

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and single hyphens.');

export const sportCategorySlugSchema = z.enum([
  'team',
  'bat-and-ball',
  'racket',
  'motorsport',
  'combat',
  'athletics',
  'aquatic',
  'winter',
  'individual',
  'mind',
  'other',
]);

export const eventStatusSchema = z.enum([
  'scheduled',
  'live',
  'completed',
  'postponed',
  'cancelled',
  'delayed',
]);

/**
 * Candidate cursor-pagination schema. API-wide pagination remains a P1 decision;
 * no public endpoint consumes this schema yet.
 */
export const paginationQuerySchema = z
  .object({
    cursor: z.string().trim().min(1).max(512).optional(),
    limit: z
      .string()
      .regex(/^\d+$/, 'Page size must be a whole number.')
      .default('20')
      .transform(Number)
      .pipe(z.number().int().min(1).max(100)),
  })
  .strict();

export const apiErrorResponseSchema = z
  .object({
    error: z.object({
      code: z.string().min(1),
      message: z.string().min(1),
      details: z
        .array(
          z.object({
            field: z.string().optional(),
            issue: z.string().min(1),
          }),
        )
        .optional(),
    }),
  })
  .strict();

/**
 * Parse an HTTP Authorization header without exposing malformed credentials.
 * Returns only the bearer token; callers should never log the returned value.
 */
export const bearerAuthorizationSchema = z
  .string()
  .trim()
  .regex(/^Bearer[ \t]+[^ \t\r\n]+$/i, 'Expected a bearer authorization header.')
  .transform((value) => value.replace(/^Bearer[ \t]+/i, ''));

export function parseBearerToken(authorization: string | undefined | null): string | null {
  if (authorization == null) return null;
  const result = bearerAuthorizationSchema.safeParse(authorization);
  return result.success ? result.data : null;
}

export function toValidationDetails(error: z.ZodError): Array<{ field?: string; issue: string }> {
  return error.issues.map((issue) => ({
    ...(issue.path.length ? { field: issue.path.join('.') } : {}),
    issue: issue.message,
  }));
}

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
export type ApiErrorResponseInput = z.input<typeof apiErrorResponseSchema>;
