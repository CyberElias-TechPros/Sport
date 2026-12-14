import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { completeAuthCallback, type AuthCallbackParams } from '../../lib/auth-callback';

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<AuthCallbackParams>();
  const router = useRouter();
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    void completeAuthCallback({
      code: first(params.code),
      token_hash: first(params.token_hash),
      type: first(params.type),
      error: first(params.error),
    })
      .then((destination) => {
        if (active) router.replace(destination);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [params.code, params.error, params.token_hash, params.type, router]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        {error ? (
          <>
            <Text style={styles.title}>That sign-in link could not be verified</Text>
            <Text style={styles.body}>
              The link may have expired or already been used. Request a new one and try again.
            </Text>
            <Pressable
              onPress={() => router.replace('/auth')}
              accessibilityRole="button"
              style={styles.button}
            >
              <Text style={styles.buttonText}>Return to sign in</Text>
            </Pressable>
          </>
        ) : (
          <>
            <ActivityIndicator color="#3DDC97" size="large" />
            <Text style={styles.body}>Completing secure sign-in…</Text>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, justifyContent: 'center', backgroundColor: '#0B0F14' },
  content: { alignItems: 'center', padding: 24 },
  title: { color: '#F5F7FA', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  body: { marginTop: 14, color: '#A7B3C2', lineHeight: 22, textAlign: 'center' },
  button: {
    marginTop: 24,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 9,
    backgroundColor: '#3DDC97',
  },
  buttonText: { color: '#062312', fontWeight: '800' },
});
