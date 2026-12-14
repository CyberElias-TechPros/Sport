import { randomUUID } from 'node:crypto';
import cors from 'cors';
import express from 'express';
import { createSupabaseAuthService, type AuthService } from './auth/supabase-auth';
import { errorHandler, HttpError, notFoundHandler } from './middleware/error-handler';
import { healthRouter } from './routes/health';
import { createV1Router } from './routes/v1';

interface CreateAppOptions {
  authService?: AuthService;
  allowedOrigins?: string[];
}

function configuredOrigins(explicitOrigins?: string[]): string[] {
  if (explicitOrigins) return explicitOrigins;
  const envValue = process.env.CORS_ORIGIN;
  if (envValue === undefined) return ['http://localhost:3000'];
  return envValue.split(',');
}

export function createApp(options: CreateAppOptions = {}) {
  const app = express();
  const allowedOrigins = new Set(
    configuredOrigins(options.allowedOrigins)
      .map((origin) => origin.trim())
      .filter(Boolean),
  );

  // Correlate responses and logs with a generated ID. Only route patterns, not
  // URLs, query strings, headers, or request bodies, are written to logs.
  app.use((req, res, next) => {
    const requestId = randomUUID();
    const startedAt = process.hrtime.bigint();
    res.setHeader('X-Request-Id', requestId);
    res.once('finish', () => {
      const route = req.route ? `${req.baseUrl}${String(req.route.path)}` : 'unmatched';
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      console.log(
        JSON.stringify({
          level: 'info',
          event: 'http_request',
          requestId,
          method: req.method,
          route,
          status: res.statusCode,
          durationMs: Math.round(durationMs * 100) / 100,
        }),
      );
    });
    next();
  });

  app.use(
    cors({
      origin(origin, callback) {
        // Non-browser callers such as native Android do not send an Origin header.
        if (!origin || allowedOrigins.has(origin)) return callback(null, true);
        return callback(new HttpError(403, 'CORS_ORIGIN_DENIED', 'This origin is not allowed.'));
      },
      // The API uses bearer tokens rather than cross-origin cookies.
      credentials: false,
    }),
  );
  app.use(express.json({ limit: '1mb', strict: true }));

  app.use(healthRouter);
  app.use('/api/v1', createV1Router(options.authService ?? createSupabaseAuthService()));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
