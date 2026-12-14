import { createClient } from '@supabase/supabase-js';
import { getSupabasePublicEnvironment, isSupabaseConfigured } from '@/lib/supabase/env';
import { bootstrapSporteefiedDatabase, shouldAttemptBootstrap } from '@/lib/server/bootstrap-db';

type SportRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  is_active: boolean;
};

type SportResponse = {
  id: string;
  slug: string;
  name: string;
  category: string;
  isActive: boolean;
};

const sampleSports: SportResponse[] = [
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

export const dynamic = 'force-dynamic';

type SupabaseReadResult =
  | { ok: true; data: SportResponse[] }
  | { ok: false; reason: string };

async function readSportsFromSupabase(): Promise<SupabaseReadResult> {
  if (!isSupabaseConfigured()) return { ok: false, reason: 'not_configured' };

  const fetchSports = async () => {
    const { url, publishableKey } = getSupabasePublicEnvironment();
    const supabase = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    return supabase
      .from('sports')
      .select('id, slug, name, category, is_active')
      .eq('is_active', true)
      .order('name', { ascending: true });
  };

  try {
    let { data, error } = await fetchSports();

    // Self-heal on first deploy: if the schema hasn't been applied to the
    // configured Supabase project yet, apply the idempotent SQL and retry once.
    if (error && shouldAttemptBootstrap(error.message)) {
      const bootstrap = await bootstrapSporteefiedDatabase();
      if (bootstrap.ok && !bootstrap.skipped) {
        ({ data, error } = await fetchSports());
      }
    }

    if (error) {
      return { ok: false, reason: `db_error:${error.code ?? 'unknown'}` };
    }
    if (!data || data.length === 0) return { ok: false, reason: 'empty' };

    return {
      ok: true,
      data: (data as SportRow[]).map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        category: row.category,
        isActive: row.is_active,
      })),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const safe = message.replace(/https?:\/\/[^\s]+/g, '[url]').slice(0, 120);
    return { ok: false, reason: `exception:${safe}` };
  }
}

async function readSportsFromInternalApi(origin: string): Promise<{
  data: unknown[];
  nextCursor: string | null;
  source: string;
} | null> {
  try {
    const upstreamUrl = new URL('/api/v1/sports', origin);
    const upstream = await fetch(upstreamUrl, { cache: 'no-store' });
    if (!upstream.ok) return null;

    const body = (await upstream.json()) as {
      data?: unknown[];
      nextCursor?: string | null;
      source?: string;
    };

    if (!Array.isArray(body.data)) return null;
    return {
      data: body.data,
      nextCursor: body.nextCursor ?? null,
      source: body.source === 'sample' ? 'sample' : 'express-api',
    };
  } catch {
    return null;
  }
}

export async function GET() {
  const internalApiOrigin = process.env.SPORT_API_INTERNAL_URL;
  if (internalApiOrigin) {
    const internal = await readSportsFromInternalApi(internalApiOrigin);
    if (internal && internal.source !== 'sample') {
      return Response.json(internal);
    }
    // If the internal API is only returning sample data, prefer a direct DB read
    // (the web deployment may have Supabase configured even when the API does not).
    if (internal?.source === 'sample') {
      const dbResult = await readSportsFromSupabase();
      if (dbResult.ok) {
        return Response.json({ data: dbResult.data, nextCursor: null, source: 'supabase' });
      }
      return Response.json({ ...internal, diagnostics: { supabase: dbResult.reason } });
    }
  }

  const dbResult = await readSportsFromSupabase();
  if (dbResult.ok) {
    return Response.json({
      data: dbResult.data,
      nextCursor: null,
      source: 'supabase',
    });
  }

  return Response.json({
    data: sampleSports,
    nextCursor: null,
    source: 'sample',
    diagnostics: {
      supabaseConfigured: isSupabaseConfigured(),
      hasSupabaseUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL),
      hasSupabaseKey: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
          process.env.SUPABASE_PUBLISHABLE_KEY ||
          process.env.SUPABASE_ANON_KEY,
      ),
      supabase: dbResult.reason,
    },
  });
}
