import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { createSupabaseAuthService, type AuthService } from '../../auth/supabase-auth';
import { createRequireAuth } from '../../middleware/require-auth';
import type { AuthenticatedUser } from '../../auth/supabase-auth';

type SportRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  is_active: boolean;
};

const sampleSports = [
  { id: 'sport-football', slug: 'football', name: 'Football', category: 'team', isActive: true },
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
  { id: 'sport-rugby', slug: 'rugby', name: 'Rugby', category: 'team', isActive: true },
  {
    id: 'sport-american-football',
    slug: 'american-football',
    name: 'American Football',
    category: 'team',
    isActive: true,
  },
  {
    id: 'sport-baseball',
    slug: 'baseball',
    name: 'Baseball',
    category: 'bat-and-ball',
    isActive: true,
  },
  {
    id: 'sport-ice-hockey',
    slug: 'ice-hockey',
    name: 'Ice Hockey',
    category: 'team',
    isActive: true,
  },
  {
    id: 'sport-formula-1',
    slug: 'formula-1',
    name: 'Formula 1',
    category: 'motorsport',
    isActive: true,
  },
  { id: 'sport-motogp', slug: 'motogp', name: 'MotoGP', category: 'motorsport', isActive: true },
  { id: 'sport-boxing', slug: 'boxing', name: 'Boxing', category: 'combat', isActive: true },
  { id: 'sport-mma', slug: 'mma', name: 'MMA', category: 'combat', isActive: true },
  {
    id: 'sport-athletics',
    slug: 'athletics',
    name: 'Athletics',
    category: 'athletics',
    isActive: true,
  },
  { id: 'sport-golf', slug: 'golf', name: 'Golf', category: 'individual', isActive: true },
  { id: 'sport-cycling', slug: 'cycling', name: 'Cycling', category: 'individual', isActive: true },
  { id: 'sport-swimming', slug: 'swimming', name: 'Swimming', category: 'aquatic', isActive: true },
  { id: 'sport-esports', slug: 'esports', name: 'Esports', category: 'mind', isActive: true },
];

function getSupabasePublicEnv(env: NodeJS.ProcessEnv) {
  const url = env.SUPABASE_URL;
  const publishableKey = env.SUPABASE_PUBLISHABLE_KEY ?? env.SUPABASE_ANON_KEY;
  if (!url || !publishableKey) return null;
  return { url, publishableKey };
}

async function readSportsFromSupabase(env: NodeJS.ProcessEnv) {
  const config = getSupabasePublicEnv(env);
  if (!config) return null;

  const supabase = createClient(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { data, error } = await supabase
    .from('sports')
    .select('id, slug, name, category, is_active')
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (error || !data || data.length === 0) return null;

  return (data as SportRow[]).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    isActive: row.is_active,
  }));
}

// P1/P2 transition routes. DB-backed sports are used when Supabase is configured;
// news/events remain unavailable until their P2/P3 data paths are implemented.
export function createV1Router(authService: AuthService = createSupabaseAuthService()) {
  const v1Router = Router();

  v1Router.get('/', (_req, res) => {
    res.json({
      name: 'Sporteefied API',
      version: 'v1',
      status: 'foundation',
      message:
        'Sporteefied API v1 foundation is running. DB-backed sports are enabled when Supabase is configured.',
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

  v1Router.get('/sports', async (_req, res, next) => {
    try {
      const dbSports = await readSportsFromSupabase(process.env);
      if (dbSports) {
        res.json({ data: dbSports, nextCursor: null, source: 'supabase' });
        return;
      }

      // Explicit fallback when Supabase is not configured or migrations/data are unavailable.
      res.json({ data: sampleSports, nextCursor: null, source: 'sample' });
    } catch (error) {
      next(error);
    }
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
