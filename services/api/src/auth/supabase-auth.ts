import { createClient } from '@supabase/supabase-js';

export type AuthenticatedUser = {
  id: string;
  email: string | null;
};

export interface AuthService {
  getUser(accessToken: string): Promise<AuthenticatedUser | null>;
  hasRole(accessToken: string, roleName: string): Promise<boolean>;
}

export class AuthConfigurationError extends Error {
  constructor() {
    super('Supabase Auth environment is not configured.');
    this.name = 'AuthConfigurationError';
  }
}

/**
 * Creates an Auth service that uses the public Supabase key and the caller's
 * access token. It never uses a service-role key, so database RLS remains active.
 */
export function createSupabaseAuthService(env: NodeJS.ProcessEnv = process.env): AuthService {
  function clientForToken(accessToken: string) {
    const url = env.SUPABASE_URL;
    const publishableKey = env.SUPABASE_PUBLISHABLE_KEY ?? env.SUPABASE_ANON_KEY;

    if (!url || !publishableKey) throw new AuthConfigurationError();

    return createClient(url, publishableKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
      global: {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    });
  }

  return {
    async getUser(accessToken) {
      const client = clientForToken(accessToken);
      const { data, error } = await client.auth.getUser(accessToken);

      if (error) {
        const status = 'status' in error ? error.status : undefined;
        if (status === 400 || status === 401 || status === 403) return null;
        throw error;
      }

      if (!data.user) return null;
      return { id: data.user.id, email: data.user.email ?? null };
    },

    async hasRole(accessToken, roleName) {
      const client = clientForToken(accessToken);
      const { data, error } = await client.rpc('has_role', { role_name: roleName });
      if (error) throw error;
      return data === true;
    },
  };
}
