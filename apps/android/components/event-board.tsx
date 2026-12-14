import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DataState } from './data-state';

const sports = ['All sports', 'Football', 'Basketball', 'Formula 1', 'Cricket', 'Tennis'];

const views = {
  live: {
    title: 'Live hub',
    eyebrow: 'SCORES & EVENTS',
    description: 'Browse current multi-sport events from approved, rights-cleared sources.',
    empty: 'live events',
  },
  scores: {
    title: 'Recent scores',
    eyebrow: 'RESULTS',
    description: 'Review verified results by sport. Scores are never estimated or invented.',
    empty: 'completed results',
  },
  fixtures: {
    title: 'Upcoming fixtures',
    eyebrow: 'SCHEDULE',
    description: 'Browse upcoming events when a permitted, verified schedule is available.',
    empty: 'upcoming fixtures',
  },
} as const;

const tabs = [
  { href: '/live', id: 'live', label: 'Live' },
  { href: '/scores', id: 'scores', label: 'Scores' },
  { href: '/fixtures', id: 'fixtures', label: 'Fixtures' },
] as const;

type EventMode = keyof typeof views;

export function EventBoard({ mode }: { mode: EventMode }) {
  const [activeSport, setActiveSport] = useState('All sports');
  const view = views[mode];
  const sportPrefix = activeSport === 'All sports' ? '' : `${activeSport} `;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.heading}>
          <View style={styles.headingCopy}>
            <Text style={styles.eyebrow}>{view.eyebrow}</Text>
            <Text style={styles.title}>{view.title}</Text>
          </View>
          <Text style={styles.updated}>Updated: unavailable</Text>
        </View>
        <Text style={styles.description}>{view.description}</Text>

        <View style={styles.tabs} accessibilityRole="tablist" accessibilityLabel="Event views">
          {tabs.map((tab) => {
            const selected = tab.id === mode;
            return (
              <Link key={tab.id} href={tab.href} asChild>
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  style={[styles.tab, selected && styles.tabSelected]}
                >
                  <Text style={[styles.tabText, selected && styles.tabTextSelected]}>
                    {tab.label}
                  </Text>
                </Pressable>
              </Link>
            );
          })}
        </View>

        <View style={styles.filterPanel}>
          <Text style={styles.filterLabel}>FILTER BY SPORT</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sportFilters}
          >
            {sports.map((sport) => {
              const selected = activeSport === sport;
              return (
                <Pressable
                  key={sport}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setActiveSport(sport)}
                  style={[styles.sportButton, selected && styles.sportButtonSelected]}
                >
                  <Text
                    style={[styles.sportButtonText, selected && styles.sportButtonTextSelected]}
                  >
                    {sport}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.emptyPanel}>
          <DataState
            title={`No verified ${sportPrefix}${view.empty} available`}
            description="Sporteefied will not invent scores, schedules, event details, or timestamps. Event data will appear only after a licensed provider is approved and verified."
            tone="warning"
          />
          <Text style={styles.provenance}>Source: none configured · Last updated: unavailable</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B0F14' },
  container: { paddingHorizontal: 18, paddingTop: 17, paddingBottom: 24, gap: 14 },
  heading: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headingCopy: { flex: 1 },
  eyebrow: {
    color: '#3DDC97',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 3,
  },
  title: { color: '#F5F7FA', fontSize: 25, fontWeight: '800' },
  updated: { color: '#748298', fontSize: 10, textAlign: 'right' },
  description: { color: '#A7B3C2', fontSize: 13, lineHeight: 19 },
  tabs: {
    flexDirection: 'row',
    gap: 6,
    padding: 4,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 10,
    backgroundColor: '#121923',
  },
  tab: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderRadius: 7,
  },
  tabSelected: { backgroundColor: '#182131' },
  tabText: { color: '#A7B3C2', fontSize: 11, fontWeight: '700' },
  tabTextSelected: { color: '#3DDC97' },
  filterPanel: {
    gap: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 12,
    backgroundColor: '#121923',
  },
  filterLabel: { color: '#748298', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  sportFilters: { gap: 7, paddingRight: 4 },
  sportButton: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 20,
    backgroundColor: '#0B0F14',
  },
  sportButtonSelected: { borderColor: '#3DDC97', backgroundColor: '#103123' },
  sportButtonText: { color: '#A7B3C2', fontSize: 10, fontWeight: '700' },
  sportButtonTextSelected: { color: '#B7F5D7' },
  emptyPanel: { flex: 1, minHeight: 280, justifyContent: 'center', gap: 12 },
  provenance: { color: '#748298', fontSize: 10, textAlign: 'center' },
});
