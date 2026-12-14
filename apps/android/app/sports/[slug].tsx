import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { Link, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Sport } from '@sporteefied/types';
import { DataState } from '../../components/data-state';
import { apiClient } from '../../lib/api-client';

const SAMPLE_SPORTS: Sport[] = [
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

export default function SportDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [sport, setSport] = useState<Sport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get<{ data: Sport[] }>('/sports')
      .then((body) => {
        if (!cancelled)
          setSport(body.data.find((item) => item.slug === slug && item.isActive) ?? null);
      })
      .catch(() => {
        if (!cancelled) setSport(SAMPLE_SPORTS.find((item) => item.slug === slug) ?? null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Link href="/sports" asChild>
          <Pressable style={styles.back}>
            <Text style={styles.backText}>← All sports</Text>
          </Pressable>
        </Link>
        {loading ? (
          <ActivityIndicator color="#3DDC97" style={{ marginTop: 34 }} />
        ) : !sport ? (
          <DataState
            title="Sport not found"
            description="This sport is not in the current directory."
          />
        ) : (
          <>
            <View style={styles.hero}>
              <Text style={styles.eyebrow}>
                {sport.category.replaceAll('-', ' ').toUpperCase()}
              </Text>
              <Text style={styles.title}>{sport.name}</Text>
              <Text style={styles.subtitle}>
                Explore public coverage and discover what is available for{' '}
                {sport.name.toLowerCase()}.
              </Text>
            </View>
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>News &amp; stories</Text>
                <Text style={styles.unavailable}>Unavailable</Text>
              </View>
              <DataState
                title="No verified coverage yet"
                description="News sources are not connected until source rights are verified."
                tone="warning"
              />
            </View>
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Scores &amp; events</Text>
                <Text style={styles.unavailable}>Unavailable</Text>
              </View>
              <DataState
                title="No verified schedule yet"
                description="Scores and fixtures will appear after an approved provider is configured."
                tone="warning"
              />
            </View>
            <Text style={styles.provenance}>
              Directory details are subject to the current sports catalog.
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B0F14' },
  container: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 28, gap: 17 },
  back: { alignSelf: 'flex-start', minHeight: 36, justifyContent: 'center' },
  backText: { color: '#4EA1FF', fontSize: 13, fontWeight: '700' },
  hero: {
    padding: 21,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 15,
    backgroundColor: '#121923',
  },
  eyebrow: {
    color: '#3DDC97',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  title: { color: '#F5F7FA', fontSize: 28, fontWeight: '800', letterSpacing: -0.7 },
  subtitle: { marginTop: 7, color: '#A7B3C2', fontSize: 13, lineHeight: 20 },
  section: { gap: 10 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: '#F5F7FA', fontSize: 17, fontWeight: '800' },
  unavailable: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
    color: '#A7B3C2',
    fontSize: 9,
    fontWeight: '700',
  },
  provenance: { color: '#748298', fontSize: 10, textAlign: 'center' },
});
