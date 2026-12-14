import 'react-native-url-polyfill/auto';

import * as SecureStore from 'expo-secure-store';
import { createClient, type SupportedStorage } from '@supabase/supabase-js';

const secureSessionStorage: SupportedStorage = {
  getItem: SecureStore.getItemAsync,
  setItem: SecureStore.setItemAsync,
  removeItem: SecureStore.deleteItemAsync,
};

let client: ReturnType<typeof createClient> | undefined;

function getPublicEnvironment() {
  return {
    url: process.env.EXPO_PUBLIC_SUPABASE_URL,
    publishableKey:
      process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  };
}

export function isSupabaseConfigured() {
  const { url, publishableKey } = getPublicEnvironment();
  return Boolean(url && publishableKey);
}

/** Create the shared Supabase Auth client using encrypted device storage. */
export function getSupabaseClient() {
  if (client) return client;

  const { url, publishableKey } = getPublicEnvironment();

  if (!url || !publishableKey) {
    throw new Error(
      'Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and ' +
        'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or the legacy EXPO_PUBLIC_SUPABASE_ANON_KEY).',
    );
  }

  client = createClient(url, publishableKey, {
    auth: {
      storage: secureSessionStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  });

  return client;
}
