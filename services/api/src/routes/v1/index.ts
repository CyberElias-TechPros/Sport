import { Router } from 'express';
import { createSupabaseAuthService, type AuthService } from '../../auth/supabase-auth';
import { createRequireAuth } from '../../middleware/require-auth';
import type { AuthenticatedUser } from '../../auth/supabase-auth';

// P1 foundation routes. DB-backed sports/events and editorial resources land in P2/P3.
export function createV1Router(authService: AuthService = createSupabaseAuthService()) {
  const v1Router = Router();

  v1Router.get('/', (_req, res) => {
    res.json({
      name: 'Sporteefied API',
      version: 'v1',
      status: 'foundation',
      message: 'Sporteefied API v1 foundation is running. Resource endpoints land in Phase 2+.',
      links: {
        health: '/health',
        sports: '/api/v1/sports',
        news: '/api/v1/news',
        events: '/api/v1/events',
        me: '/api/v1/me',
      },
    });
  });

  v1Router.get('/me', createRequireAuth(authService), (_req, res) => {
    const user = res.locals.authenticatedUser as AuthenticatedUser;
    res.json({ data: { id: user.id, email: user.email } });
  });

  v1Router.get('/sports', (_req, res) => {
    // P2-01: replace with DB-backed sports taxonomy. This list is an explicit sample, not a live catalog.
    res.json({
      data: [
        {
          id: 'sport-football',
          slug: 'football',
          name: 'Football',
          category: 'team',
          isActive: true,
        },
        {
          id: 'sport-basketball',
          slug: 'basketball',
          name: 'Basketball',
          category: 'team',
          isActive: true,
        },
        {
          id: 'sport-cricket',
          slug: 'cricket',
          name: 'Cricket',
          category: 'bat-and-ball',
          isActive: true,
        },
        { id: 'sport-tennis', slug: 'tennis', name: 'Tennis', category: 'racket', isActive: true },
        {
          id: 'sport-formula-1',
          slug: 'formula-1',
          name: 'Formula 1',
          category: 'motorsport',
          isActive: true,
        },
        {
          id: 'sport-athletics',
          slug: 'athletics',
          name: 'Athletics',
          category: 'athletics',
          isActive: true,
        },
      ],
      nextCursor: null,
      source: 'sample',
    });
  });

  v1Router.get('/news', (_req, res) => {
    // P3-09: replace with DB-backed editorial/external-link articles.
    res.json({ data: [], nextCursor: null });
  });

  v1Router.get('/events', (_req, res) => {
    // P2-12: replace with DB-backed events.
    res.json({ data: [], nextCursor: null });
  });

  return v1Router;
}
