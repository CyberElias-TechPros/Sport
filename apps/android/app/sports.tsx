import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import type { Sport } from '@sporteefied/types';

const API_BASE = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:4000';

const FALLBACK_SPORTS: Sport[] = [
  { id: 'sport-football', slug: 'football', name: 'Football', category: 'team', isActive: true },
  { id: 'sport-basketball', slug: 'basketball', name: 'Basketball', category: 'team', isActive: true },
  { id: 'sport-cricket', slug: 'cricket', name: 'Cricket', category: 'bat-and-ball', isActive: true },
  { id: 'sport-tennis', slug: 'tennis', name: 'Tennis', category: 'racket', isActive: true },
  { id: 'sport-formula-1', slug: 'formula-1', name: 'Formula 1', category: 'motorsport', isActive: true },
  { id: 'sport-athletics', slug: 'athletics', name: 'Athletics', category: 'athletics', isActive: true },
];

export default function SportsScreen() {
  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<'api' | 'fallback'>('fallback');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(`${API_BASE}/api/v1/sports`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = (await res.json()) as { data: Sport[] };
        if (!cancelled) {
          setSports(body.data);
          setSource('api');
        }
      } catch {
        if (!cancelled) {
          setSports(FALLBACK_SPORTS);
          setSource('fallback');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Sports</Text>
        <Text style={styles.subtitle}>
          Extensible multi-sport catalogue. {source === 'api' ? 'Loaded from API.' : 'Showing fallback data (API not reachable).'}
        </Text>
      </View>
      {loading ? (
        <ActivityIndicator color="#3DDC97" style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={sports}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>{item.category} · {item.slug}</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B0F14' },
  header: { padding: 24, paddingBottom: 8 },
  title: { color: '#F5F7FA', fontSize: 28, fontWeight: '800' },
  subtitle: { color: '#A7B3C2', marginTop: 6, lineHeight: 20 },
  list: { padding: 24, paddingTop: 12, gap: 10 },
  card: { backgroundColor: '#121923', borderColor: '#243041', borderWidth: 1, borderRadius: 12, padding: 14 },
  name: { color: '#F5F7FA', fontSize: 16, fontWeight: '700' },
  meta: { color: '#A7B3C2', marginTop: 4, fontSize: 13 },
});
