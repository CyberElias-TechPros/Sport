import type { EmailOtpType } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabase';

export type AuthCallbackParams = {
  code?: string | string[];
  token_hash?: string | string[];
  type?: string | string[];
  error?: string | string[];
};

export type AuthCallbackDestination = '/' | '/auth/reset-password';

const EMAIL_OTP_TYPES = new Set<EmailOtpType>([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email',
  'email_change',
]);
const pendingCallbacks = new Map<string, Promise<AuthCallbackDestination>>();

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function completeAuthCallback(params: AuthCallbackParams): Promise<AuthCallbackDestination> {
  const code = first(params.code);
  const tokenHash = first(params.token_hash);
  const type = first(params.type);
  const key = code ?? (tokenHash && type ? `${type}:${tokenHash}` : '');
  if (!key || first(params.error))
    return Promise.reject(new Error('Invalid authentication callback.'));

  const existing = pendingCallbacks.get(key);
  if (existing) return existing;

  const task = (async (): Promise<AuthCallbackDestination> => {
    const supabase = getSupabaseClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) throw error;
      return '/';
    }

    if (!tokenHash || !type || !EMAIL_OTP_TYPES.has(type as EmailOtpType)) {
      throw new Error('Invalid authentication callback.');
    }

    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as EmailOtpType,
    });
    if (error) throw error;
    return type === 'recovery' ? '/auth/reset-password' : '/';
  })();

  pendingCallbacks.set(key, task);
  void task.then(
    () => setTimeout(() => pendingCallbacks.delete(key), 30_000),
    () => setTimeout(() => pendingCallbacks.delete(key), 30_000),
  );
  return task;
}
