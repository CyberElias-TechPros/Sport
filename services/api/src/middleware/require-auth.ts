import type { Request, RequestHandler } from 'express';
import { parseBearerToken } from '@sporteefied/validation';
import {
  AuthConfigurationError,
  type AuthService,
  type AuthenticatedUser,
} from '../auth/supabase-auth';
import { HttpError } from './error-handler';

function requireBearerToken(req: Request): string {
  const accessToken = parseBearerToken(req.header('authorization'));
  if (!accessToken) {
    throw new HttpError(401, 'AUTH_REQUIRED', 'A valid bearer token is required.');
  }
  return accessToken;
}

export function createRequireAuth(auth: AuthService): RequestHandler {
  return (req, res, next) => {
    void (async () => {
      const accessToken = requireBearerToken(req);

      try {
        const user = await auth.getUser(accessToken);
        if (!user)
          throw new HttpError(401, 'INVALID_TOKEN', 'The access token is invalid or expired.');
        res.setHeader('Cache-Control', 'private, no-store');
        res.locals.authenticatedUser = user as AuthenticatedUser;
      } catch (error) {
        if (error instanceof HttpError) throw error;
        if (error instanceof AuthConfigurationError) {
          throw new HttpError(503, 'AUTH_NOT_CONFIGURED', 'Authentication is not configured.');
        }
        throw new HttpError(503, 'AUTH_UNAVAILABLE', 'Authentication is temporarily unavailable.');
      }

      next();
    })().catch(next);
  };
}

export function createRequireRole(auth: AuthService, roleName: string): RequestHandler {
  return (req, res, next) => {
    void (async () => {
      const user = res.locals.authenticatedUser as AuthenticatedUser | undefined;
      if (!user) throw new HttpError(401, 'AUTH_REQUIRED', 'Authentication is required.');
      const accessToken = requireBearerToken(req);

      try {
        const allowed = await auth.hasRole(accessToken, roleName);
        if (!allowed)
          throw new HttpError(
            403,
            'FORBIDDEN',
            'You do not have permission to perform this action.',
          );
      } catch (error) {
        if (error instanceof HttpError) throw error;
        if (error instanceof AuthConfigurationError) {
          throw new HttpError(503, 'AUTH_NOT_CONFIGURED', 'Authentication is not configured.');
        }
        throw new HttpError(503, 'AUTHZ_UNAVAILABLE', 'Authorization is temporarily unavailable.');
      }

      next();
    })().catch(next);
  };
}
