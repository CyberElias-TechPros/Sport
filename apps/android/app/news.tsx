import { SafeAreaView } from 'react-native-safe-area-context';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DataState } from '../components/data-state';

export default function NewsScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>EDITORIAL &amp; VERIFIED SOURCES</Text>
            <Text style={styles.title}>News &amp; stories</Text>
          </View>
          <Text style={styles.unavailable}>No sources</Text>
        </View>
        <View style={styles.filterBar}>
          <Text style={styles.filterLabel}>FILTERS</Text>
          <View style={styles.filterRow}>
            <Text style={styles.filterChip}>All sports · unavailable</Text>
            <Text style={styles.filterChip}>All sources · unavailable</Text>
          </View>
        </View>
        <View style={styles.emptyPanel}>
          <DataState
            title="News coverage is not connected yet"
            description="External publishers are not enabled until source rights are verified. Coverage will include permitted summaries, publisher attribution, freshness, and a link to the original."
            tone="warning"
          />
        </View>
        <Text style={styles.provenance}>
          External sources: none configured · Last updated: unavailable
        </Text>
        <Link href="/sports" asChild>
          <Pressable style={styles.action}>
            <Text style={styles.actionText}>Explore sports instead →</Text>
          </Pressable>
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B0F14' },
  container: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 26, gap: 15 },
  header: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  eyebrow: {
    color: '#3DDC97',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  title: { color: '#F5F7FA', fontSize: 25, fontWeight: '800' },
  unavailable: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#5B472D',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
    color: '#FFB454',
    fontSize: 10,
    fontWeight: '700',
  },
  filterBar: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 12,
    backgroundColor: '#121923',
    gap: 8,
  },
  filterLabel: { color: '#748298', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  filterChip: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: '#748298',
    backgroundColor: '#0B0F14',
    fontSize: 10,
  },
  emptyPanel: { flex: 1, minHeight: 290, justifyContent: 'center' },
  provenance: { color: '#748298', fontSize: 10, textAlign: 'center' },
  action: { alignSelf: 'flex-start', paddingVertical: 7 },
  actionText: { color: '#4EA1FF', fontSize: 13, fontWeight: '700' },
});
