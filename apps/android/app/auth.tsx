import { useState } from 'react';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { completeAuthCallback, type AuthCallbackParams } from '../lib/auth-callback';
import { getProviderLabel, parseOAuthProviders, type OAuthProvider } from '../lib/auth-config';
import { isSupabaseConfigured, getSupabaseClient } from '../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

type AuthMode = 'sign-in' | 'sign-up' | 'email-link' | 'recovery';

const oauthProviders = parseOAuthProviders(process.env.EXPO_PUBLIC_SUPABASE_OAUTH_PROVIDERS);
const getCallbackUrl = () => Linking.createURL('auth/callback');

function queryParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function callbackParamsFromUrl(url: string): AuthCallbackParams {
  const parsed = Linking.parse(url);
  return {
    code: queryParam(parsed.queryParams?.code as string | string[] | undefined),
    token_hash: queryParam(parsed.queryParams?.token_hash as string | string[] | undefined),
    type: queryParam(parsed.queryParams?.type as string | string[] | undefined),
    error: queryParam(parsed.queryParams?.error as string | string[] | undefined),
  };
}

export default function AuthScreen() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function selectMode(nextMode: AuthMode) {
    setMode(nextMode);
    setOtpSent(false);
    setOtpCode('');
    setMessage('');
    setError('');
  }

  async function handleSubmit() {
    setMessage('');
    setError('');
    if (!configured) {
      setError(
        'Authentication is not configured in this environment. Continue browsing as a guest.',
      );
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (mode === 'sign-up' && password.length < 8) {
      setError('Use a password with at least eight characters.');
      return;
    }
    if (mode === 'sign-up' && password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    if (mode === 'email-link' && otpSent && !/^\d{6}$/.test(otpCode)) {
      setError('Enter the six-digit code from your email.');
      return;
    }

    setBusy(true);
    try {
      const supabase = getSupabaseClient();
      const emailRedirectTo = getCallbackUrl();

      if (mode === 'sign-in') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (signInError) throw signInError;
        router.replace('/');
      } else if (mode === 'sign-up') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: { emailRedirectTo },
        });
        if (signUpError) throw signUpError;
        if (data.session) router.replace('/');
        else
          setMessage(
            'Account created. Check your email to confirm your address, then return to sign in.',
          );
      } else if (mode === 'email-link' && !otpSent) {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email: normalizedEmail,
          options: { emailRedirectTo },
        });
        if (otpError) throw otpError;
        setOtpSent(true);
        setMessage(
          'Check your email for a sign-in link. If your email template includes a numeric code, enter it below.',
        );
      } else if (mode === 'email-link') {
        const { error: verifyError } = await supabase.auth.verifyOtp({
          email: normalizedEmail,
          token: otpCode,
          type: 'email',
        });
        if (verifyError) throw verifyError;
        router.replace('/');
      } else {
        const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(
          normalizedEmail,
          {
            redirectTo: emailRedirectTo,
          },
        );
        if (recoveryError) throw recoveryError;
        setMessage('If an account exists for that address, recovery instructions are on the way.');
      }
    } catch {
      setError(
        mode === 'sign-in'
          ? 'Sign-in failed. Check your email and password, then try again.'
          : 'We could not complete that request. Check your details or try again later.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleOAuth(provider: OAuthProvider) {
    setMessage('');
    setError('');
    if (!configured) {
      setError('Authentication is not configured in this environment.');
      return;
    }

    setBusy(true);
    try {
      const supabase = getSupabaseClient();
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: getCallbackUrl(), skipBrowserRedirect: true },
      });
      if (oauthError) throw oauthError;
      if (!data.url) throw new Error('No OAuth redirect URL was returned.');

      const result = await WebBrowser.openAuthSessionAsync(data.url, getCallbackUrl());
      if (result.type === 'success' && result.url) {
        const destination = await completeAuthCallback(callbackParamsFromUrl(result.url));
        router.replace(destination);
      } else if (result.type === 'cancel' || result.type === 'dismiss') {
        setMessage('Sign-in was cancelled. You can choose another method.');
      }
    } catch {
      setError(
        `Could not start ${getProviderLabel(provider)} sign-in. Check the provider configuration or try another method.`,
      );
    } finally {
      setBusy(false);
    }
  }

  const needsPassword = mode === 'sign-in' || mode === 'sign-up';
  const submitLabel =
    mode === 'sign-in'
      ? 'Sign in'
      : mode === 'sign-up'
        ? 'Create account'
        : mode === 'email-link'
          ? otpSent
            ? 'Verify email code'
            : 'Send sign-in link'
          : 'Send recovery email';

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Text style={styles.brand}>Sporteefied</Text>
            <Text style={styles.eyebrow}>YOUR SPORTS, YOUR COMMUNITY</Text>
            <Text style={styles.title}>
              {mode === 'recovery' ? 'Reset your password' : 'Welcome to Sporteefied'}
            </Text>
            <Text style={styles.intro}>
              Public content is available to everyone. Sign in to save interests and use account
              features.
            </Text>

            {!configured && (
              <Text style={styles.notice} accessibilityRole="alert">
                Auth is not connected in this environment. You can continue browsing as a guest.
              </Text>
            )}

            {mode !== 'recovery' && (
              <View style={styles.tabs} accessibilityRole="tablist">
                {(
                  [
                    ['sign-in', 'Password'],
                    ['sign-up', 'Create account'],
                    ['email-link', 'Email link / code'],
                  ] as const
                ).map(([tabMode, label]) => (
                  <Pressable
                    key={tabMode}
                    onPress={() => selectMode(tabMode)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: mode === tabMode }}
                    style={[styles.tab, mode === tabMode && styles.tabActive]}
                  >
                    <Text style={[styles.tabText, mode === tabMode && styles.tabTextActive]}>
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}

            <View style={styles.form}>
              <Text style={styles.label}>Email address</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor="#8291a4"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                accessibilityLabel="Email address"
                style={styles.input}
              />
              {mode === 'email-link' && otpSent && (
                <>
                  <Text style={styles.label}>One-time email code</Text>
                  <TextInput
                    value={otpCode}
                    onChangeText={(value) => setOtpCode(value.replace(/[^0-9]/g, '').slice(0, 6))}
                    placeholder="Six-digit code"
                    placeholderTextColor="#8291a4"
                    keyboardType="number-pad"
                    maxLength={6}
                    autoComplete="one-time-code"
                    accessibilityLabel="One-time email code"
                    style={styles.input}
                  />
                </>
              )}
              {needsPassword && (
                <>
                  <Text style={styles.label}>Password</Text>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder={mode === 'sign-up' ? 'At least 8 characters' : 'Your password'}
                    placeholderTextColor="#8291a4"
                    secureTextEntry
                    autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
                    textContentType={mode === 'sign-up' ? 'newPassword' : 'password'}
                    accessibilityLabel="Password"
                    style={styles.input}
                  />
                  {mode === 'sign-up' && (
                    <>
                      <Text style={styles.label}>Confirm password</Text>
                      <TextInput
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        placeholder="Enter password again"
                        placeholderTextColor="#8291a4"
                        secureTextEntry
                        autoComplete="new-password"
                        textContentType="newPassword"
                        accessibilityLabel="Confirm password"
                        style={styles.input}
                      />
                    </>
                  )}
                </>
              )}
              <Pressable
                onPress={() => void handleSubmit()}
                disabled={busy || !configured}
                accessibilityRole="button"
                style={[styles.primaryButton, (busy || !configured) && styles.disabled]}
              >
                {busy ? (
                  <ActivityIndicator color="#062312" />
                ) : (
                  <Text style={styles.primaryText}>{submitLabel}</Text>
                )}
              </Pressable>
              {mode === 'sign-in' && (
                <Pressable onPress={() => selectMode('recovery')} accessibilityRole="button">
                  <Text style={styles.link}>Forgot your password?</Text>
                </Pressable>
              )}
            </View>

            {mode !== 'recovery' && oauthProviders.length > 0 && (
              <View style={styles.providers}>
                <Text style={styles.divider}>Or continue with</Text>
                {oauthProviders.map((provider) => (
                  <Pressable
                    key={provider}
                    onPress={() => void handleOAuth(provider)}
                    disabled={busy || !configured}
                    accessibilityRole="button"
                    style={[styles.secondaryButton, (busy || !configured) && styles.disabled]}
                  >
                    <Text style={styles.secondaryText}>
                      Continue with {getProviderLabel(provider)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}

            {!!message && (
              <Text style={styles.message} accessibilityRole="alert">
                {message}
              </Text>
            )}
            {!!error && (
              <Text style={styles.error} accessibilityRole="alert">
                {error}
              </Text>
            )}

            {mode === 'recovery' ? (
              <Pressable onPress={() => selectMode('sign-in')} accessibilityRole="button">
                <Text style={styles.link}>Back to sign in</Text>
              </Pressable>
            ) : (
              <Pressable onPress={() => router.replace('/')} accessibilityRole="link">
                <Text style={styles.link}>Continue as guest — browse public content</Text>
              </Pressable>
            )}

            {oauthProviders.length === 0 && mode !== 'recovery' && (
              <Text style={styles.hint}>
                Social sign-in options appear when enabled in Supabase and listed in the app
                environment.
              </Text>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B0F14' },
  flex: { flex: 1 },
  page: { flexGrow: 1, justifyContent: 'center', padding: 18 },
  card: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    padding: 24,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 18,
    backgroundColor: '#121923',
  },
  brand: { color: '#F5F7FA', fontSize: 24, fontWeight: '800' },
  eyebrow: { marginTop: 22, color: '#3DDC97', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  title: { marginTop: 8, color: '#F5F7FA', fontSize: 27, fontWeight: '800' },
  intro: { marginTop: 8, marginBottom: 16, color: '#A7B3C2', lineHeight: 22 },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginVertical: 14,
    padding: 4,
    borderRadius: 10,
    backgroundColor: '#0B0F14',
  },
  tab: {
    flexGrow: 1,
    minHeight: 42,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 7,
    borderRadius: 8,
  },
  tabActive: { backgroundColor: '#253244' },
  tabText: { color: '#A7B3C2', fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: '#F5F7FA' },
  form: { gap: 10 },
  label: { marginTop: 5, color: '#F5F7FA', fontSize: 14, fontWeight: '700' },
  input: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#425168',
    borderRadius: 9,
    color: '#F5F7FA',
    backgroundColor: '#0B0F14',
    fontSize: 16,
  },
  primaryButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    borderRadius: 9,
    backgroundColor: '#3DDC97',
  },
  primaryText: { color: '#062312', fontSize: 15, fontWeight: '800' },
  disabled: { opacity: 0.55 },
  link: { marginTop: 14, color: '#3DDC97', fontSize: 14, fontWeight: '700' },
  providers: { gap: 8, marginTop: 18 },
  divider: { marginBottom: 5, color: '#A7B3C2', textAlign: 'center', fontSize: 13 },
  secondaryButton: {
    minHeight: 46,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#425168',
    borderRadius: 9,
    paddingHorizontal: 10,
  },
  secondaryText: { color: '#F5F7FA', fontWeight: '700' },
  hint: { marginTop: 18, color: '#A7B3C2', fontSize: 12, lineHeight: 18 },
  notice: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 8,
    color: '#A7B3C2',
    backgroundColor: '#0F1620',
    lineHeight: 20,
  },
  message: {
    marginTop: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#246347',
    borderRadius: 8,
    color: '#B7F5D7',
    backgroundColor: '#103123',
    lineHeight: 20,
  },
  error: {
    marginTop: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#71363F',
    borderRadius: 8,
    color: '#FFD4D4',
    backgroundColor: '#351B20',
    lineHeight: 20,
  },
});
