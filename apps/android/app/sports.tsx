import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link } from 'expo-router';
import type { Sport } from '@sporteefied/types';
import { filterActiveSports } from '@sporteefied/business-logic';
import { apiClient } from '../lib/api-client';

const FALLBACK_SPORTS: Sport[] = [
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
  {
    id: 'sport-formula-1',
    slug: 'formula-1',
    name: 'Formula 1',
    category: 'motorsport',
    isActive: true,
  },
  {
    id: 'sport-athletics',
    slug: 'athletics',
    name: 'Athletics',
    category: 'athletics',
    isActive: true,
  },
];

const ICONS: Record<string, string> = {
  football: '⚽',
  basketball: '🏀',
  cricket: '🏏',
  tennis: '🎾',
  'formula-1': '🏁',
  athletics: '🏃',
};

export default function SportsScreen() {
  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<'api' | 'sample'>('sample');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const body = await apiClient.get<{ data: Sport[]; source?: 'express-api' | 'sample' }>(
          '/sports',
        );
        if (!cancelled) {
          setSports(body.data.filter((sport) => sport.isActive));
          setSource(body.source === 'sample' ? 'sample' : 'api');
        }
      } catch {
        if (!cancelled) {
          setSports(FALLBACK_SPORTS);
          setSource('sample');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredSports = useMemo(() => filterActiveSports(sports, query), [query, sports]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>FIND YOUR GAME</Text>
        <Text style={styles.title}>Discover sports</Text>
        <Text style={styles.subtitle}>
          Public content is browsable without an account. Scores and fixtures appear only when
          verified.
        </Text>
        <TextInput
          accessibilityLabel="Search sports"
          placeholder="Search sports…"
          placeholderTextColor="#748298"
          value={query}
          onChangeText={setQuery}
          style={styles.search}
          returnKeyType="search"
        />
        {!loading && (
          <Text style={styles.resultCount}>
            {filteredSports.length} {filteredSports.length === 1 ? 'sport' : 'sports'}
            {source === 'sample' ? ' · sample directory' : ' · connected directory'}
          </Text>
        )}
      </View>
      {loading ? (
        <ActivityIndicator color="#3DDC97" style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={filteredSports}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>No sports found. Try another search.</Text>
          }
          renderItem={({ item }) => (
            <Link href={{ pathname: '/sports/[slug]', params: { slug: item.slug } }} asChild>
              <Pressable style={styles.card} accessibilityRole="button">
                <View style={styles.icon}>
                  <Text style={styles.iconText}>{ICONS[item.slug] ?? '◈'}</Text>
                </View>
                <View style={styles.cardCopy}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.meta}>{item.category.replaceAll('-', ' ')}</Text>
                </View>
                <Text style={styles.arrow}>→</Text>
              </Pressable>
            </Link>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B0F14' },
  header: { paddingHorizontal: 20, paddingTop: 17, paddingBottom: 8 },
  eyebrow: {
    color: '#3DDC97',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  title: { color: '#F5F7FA', fontSize: 27, fontWeight: '800' },
  subtitle: { color: '#A7B3C2', marginTop: 6, lineHeight: 20, fontSize: 13 },
  search: {
    minHeight: 43,
    marginTop: 15,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#36465E',
    borderRadius: 9,
    color: '#F5F7FA',
    backgroundColor: '#121923',
    fontSize: 14,
  },
  resultCount: { color: '#748298', marginTop: 9, fontSize: 11, fontWeight: '700' },
  list: { paddingHorizontal: 20, paddingTop: 7, paddingBottom: 18, gap: 9 },
  card: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 12,
    backgroundColor: '#121923',
  },
  icon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#246347',
    backgroundColor: '#103123',
  },
  iconText: { fontSize: 21 },
  cardCopy: { flex: 1 },
  name: { color: '#F5F7FA', fontSize: 15, fontWeight: '700' },
  meta: { color: '#A7B3C2', marginTop: 4, fontSize: 12, textTransform: 'capitalize' },
  arrow: { color: '#4EA1FF', fontSize: 20, fontWeight: '700' },
  empty: { color: '#A7B3C2', textAlign: 'center', paddingVertical: 40 },
});
