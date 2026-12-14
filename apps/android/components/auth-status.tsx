import { useEffect, useState } from 'react';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

export function AuthStatus() {
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!configured) return;

    const supabase = getSupabaseClient();
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active) setEmail(data.user?.email ?? null);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setEmail(session?.user.email ?? null);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [configured]);

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      const { error: signOutError } = await getSupabaseClient().auth.signOut();
      if (signOutError) throw signOutError;
      setEmail(null);
    } catch {
      setError('Sign-out did not complete. Try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!email) {
    return (
      <Link href="/auth" style={styles.signIn} accessibilityRole="link">
        Sign in or create account
      </Link>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.email} accessibilityLabel={`Signed in as ${email}`} numberOfLines={1}>
        {email}
      </Text>
      <Pressable
        onPress={() => void signOut()}
        disabled={busy}
        accessibilityRole="button"
        style={styles.button}
      >
        <Text style={styles.buttonText}>{busy ? 'Signing out…' : 'Sign out'}</Text>
      </Pressable>
      {!!error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  signIn: { color: '#3DDC97', fontWeight: '700', marginBottom: 20 },
  email: { maxWidth: 230, color: '#A7B3C2' },
  button: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 8,
  },
  buttonText: { color: '#3DDC97', fontWeight: '700' },
  error: { flexBasis: '100%', color: '#FFD4D4' },
});
