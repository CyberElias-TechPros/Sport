import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DataState } from '../../components/data-state';

export default function EventDetailScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Link href="/live" asChild>
          <Pressable style={styles.back} accessibilityRole="link">
            <Text style={styles.backText}>← Back to Live</Text>
          </Pressable>
        </Link>

        <View style={styles.header}>
          <Text style={styles.eyebrow}>EVENT CENTER</Text>
          <Text style={styles.title}>Event details</Text>
          <Text style={styles.subtitle}>
            Verified event information appears here when it is available from an approved source.
          </Text>
        </View>

        <DataState
          title="This event is not in the verified feed"
          description="The event could not be matched to a current, rights-cleared schedule. No teams, scores, venue, or start time are inferred from the URL."
          tone="warning"
        />

        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>KEY EVENTS</Text>
          <Text style={styles.sectionTitle}>Event timeline</Text>
          <DataState
            title="Timeline unavailable"
            description="Verified event updates are not connected."
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>MATCH CENTER</Text>
          <Text style={styles.sectionTitle}>Stats &amp; lineups</Text>
          <DataState
            title="Match data unavailable"
            description="Stats and lineups appear only when supplied by an approved source."
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B0F14' },
  container: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 28, gap: 15 },
  back: { minHeight: 36, alignSelf: 'flex-start', justifyContent: 'center' },
  backText: { color: '#4EA1FF', fontSize: 13, fontWeight: '700' },
  header: {
    padding: 20,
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
    marginBottom: 4,
  },
  title: { color: '#F5F7FA', fontSize: 25, fontWeight: '800' },
  subtitle: { color: '#A7B3C2', fontSize: 13, lineHeight: 20, marginTop: 7 },
  section: {
    padding: 15,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 12,
    backgroundColor: '#121923',
    gap: 8,
  },
  sectionEyebrow: { color: '#4EA1FF', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  sectionTitle: { color: '#F5F7FA', fontSize: 16, fontWeight: '800', marginBottom: 4 },
});
