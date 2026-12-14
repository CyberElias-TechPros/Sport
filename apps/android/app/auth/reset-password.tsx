import { useState } from 'react';
import { useRouter } from 'expo-router';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabase';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function updatePassword() {
    setMessage('');
    setError('');
    if (password.length < 8) {
      setError('Use a password with at least eight characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    if (!configured) {
      setError('Authentication is not configured in this environment.');
      return;
    }

    setBusy(true);
    try {
      const { error: updateError } = await getSupabaseClient().auth.updateUser({ password });
      if (updateError) throw updateError;
      setMessage('Your password was updated. You can now return to Sporteefied.');
      setPassword('');
      setConfirmPassword('');
    } catch {
      setError('We could not update your password. Request a new recovery link and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.eyebrow}>ACCOUNT SECURITY</Text>
          <Text style={styles.title}>Choose a new password</Text>
          <Text style={styles.body}>
            Use at least eight characters and avoid reusing another account password.
          </Text>
          <Text style={styles.label}>New password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            accessibilityLabel="New password"
            style={styles.input}
          />
          <Text style={styles.label}>Confirm new password</Text>
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            accessibilityLabel="Confirm new password"
            style={styles.input}
          />
          <Pressable
            onPress={() => void updatePassword()}
            disabled={busy || !configured}
            accessibilityRole="button"
            style={[styles.button, (busy || !configured) && styles.disabled]}
          >
            <Text style={styles.buttonText}>{busy ? 'Updating…' : 'Update password'}</Text>
          </Pressable>
          {!configured && (
            <Text style={styles.notice}>Supabase Auth is not configured here yet.</Text>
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
          <Pressable onPress={() => router.replace('/')} accessibilityRole="link">
            <Text style={styles.link}>Return to public content</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B0F14' },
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
  eyebrow: { color: '#3DDC97', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  title: { marginTop: 10, color: '#F5F7FA', fontSize: 26, fontWeight: '800' },
  body: { marginTop: 8, marginBottom: 14, color: '#A7B3C2', lineHeight: 22 },
  label: { marginTop: 10, marginBottom: 7, color: '#F5F7FA', fontWeight: '700' },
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
  button: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
    borderRadius: 9,
    backgroundColor: '#3DDC97',
  },
  buttonText: { color: '#062312', fontWeight: '800' },
  disabled: { opacity: 0.55 },
  link: { marginTop: 22, color: '#3DDC97', fontWeight: '700' },
  notice: { marginTop: 12, color: '#A7B3C2' },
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
