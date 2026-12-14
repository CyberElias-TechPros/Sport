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
import { DataState } from '../components/data-state';
import { apiClient } from '../lib/api-client';
const SAMPLES: Sport[] = [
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

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [sports, setSports] = useState<Sport[]>([]);
  const [source, setSource] = useState<'api' | 'sample'>('sample');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get<{ data: Sport[]; source?: 'express-api' | 'sample' }>('/sports')
      .then((body) => {
        if (cancelled) return;
        setSports(body.data.filter((sport) => sport.isActive));
        setSource(body.source === 'sample' ? 'sample' : 'api');
      })
      .catch(() => {
        if (cancelled) return;
        setSports(SAMPLES);
        setSource('sample');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const results = useMemo(() => filterActiveSports(sports, query), [query, sports]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>DISCOVER SPORTEEFIED</Text>
        <Text style={styles.title}>Search</Text>
        <TextInput
          accessibilityLabel="Search sports"
          autoFocus
          placeholder="Search sports…"
          placeholderTextColor="#748298"
          value={query}
          onChangeText={setQuery}
          style={styles.search}
          returnKeyType="search"
        />
        <View style={styles.categories}>
          <Text style={styles.categoryActive}>Sports</Text>
          <Text style={styles.categoryDisabled}>News · unavailable</Text>
          <Text style={styles.categoryDisabled}>Communities · unavailable</Text>
        </View>
        {!loading && (
          <Text style={styles.sourceLabel}>
            {source === 'sample' ? 'Sample sports directory' : 'Configured sports directory'}
          </Text>
        )}
      </View>
      {loading ? (
        <ActivityIndicator color="#3DDC97" style={{ marginTop: 24 }} />
      ) : query.trim() && results.length === 0 ? (
        <View style={styles.message}>
          <DataState
            title="No sports matched that search"
            description="Try another term. Search currently covers the sports directory only."
          />
        </View>
      ) : !query.trim() ? (
        <View style={styles.message}>
          <DataState
            title="Search the sports directory"
            description="Enter a sport name above. News and community search are not connected yet."
          />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Link href={{ pathname: '/sports/[slug]', params: { slug: item.slug } }} asChild>
              <Pressable style={styles.result} accessibilityRole="button">
                <View style={styles.resultIcon}>
                  <Text style={styles.resultIconText}>◈</Text>
                </View>
                <View style={styles.resultCopy}>
                  <Text style={styles.resultTitle}>{item.name}</Text>
                  <Text style={styles.resultMeta}>{item.category.replaceAll('-', ' ')}</Text>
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
  header: { paddingHorizontal: 20, paddingTop: 18 },
  eyebrow: {
    color: '#3DDC97',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 3,
  },
  title: { color: '#F5F7FA', fontSize: 27, fontWeight: '800' },
  search: {
    minHeight: 46,
    marginTop: 14,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#36465E',
    borderRadius: 10,
    color: '#F5F7FA',
    backgroundColor: '#121923',
    fontSize: 14,
  },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 14, marginBottom: 11 },
  sourceLabel: { color: '#748298', fontSize: 10, marginBottom: 7 },
  categoryActive: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#246347',
    borderRadius: 18,
    paddingHorizontal: 11,
    paddingVertical: 6,
    color: '#3DDC97',
    backgroundColor: '#103123',
    fontSize: 10,
    fontWeight: '700',
  },
  categoryDisabled: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 18,
    paddingHorizontal: 11,
    paddingVertical: 6,
    color: '#748298',
    fontSize: 10,
  },
  list: { paddingHorizontal: 20, paddingBottom: 22, gap: 8 },
  result: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 11,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 10,
    backgroundColor: '#121923',
  },
  resultIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    backgroundColor: '#103123',
  },
  resultIconText: { color: '#3DDC97', fontSize: 18 },
  resultCopy: { flex: 1 },
  resultTitle: { color: '#F5F7FA', fontSize: 14, fontWeight: '700' },
  resultMeta: { marginTop: 3, color: '#A7B3C2', fontSize: 11, textTransform: 'capitalize' },
  arrow: { color: '#4EA1FF', fontSize: 18 },
  message: { flex: 1, justifyContent: 'center', paddingHorizontal: 18, paddingBottom: 32 },
});
