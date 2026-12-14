import { Link } from 'expo-router';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

const PILLARS = [
  { label: 'MEDIA', title: 'Sports news & stories', body: 'Headlines and stories with attribution and link-out to original publishers.' },
  { label: 'LIVE', title: 'Scores & events', body: 'Fixtures, live scores, results, and standings where verified data is available.' },
  { label: 'COMMUNITY', title: 'Fans & conversations', body: 'Sport and team communities with moderation and safety from day one.' },
  { label: 'PERSONAL', title: 'Follow what you love', body: 'Follow sports, teams, players, and competitions for your feed.' },
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.eyebrow}>GLOBAL SPORTS MEDIA & FAN COMMUNITY</Text>
        <Text style={styles.title}>Sportee<Text style={styles.accent}>fied</Text></Text>
        <Text style={styles.tagline}>Every Sport. Every Story. Every Fan.</Text>
        <Text style={styles.body}>
          Follow the sports you care about, discover what&apos;s happening everywhere else, and join
          the conversation.
        </Text>

        <View style={styles.grid}>
          {PILLARS.map((p) => (
            <View key={p.title} style={styles.card}>
              <Text style={styles.pill}>{p.label}</Text>
              <Text style={styles.cardTitle}>{p.title}</Text>
              <Text style={styles.cardBody}>{p.body}</Text>
            </View>
          ))}
        </View>

        <View style={styles.status}>
          <Text style={styles.statusTitle}>Foundation status</Text>
          <Text style={styles.statusBody}>
            Phase 0 approved. P1 engineering foundation in progress. Android app shell scaffolded.
            Data sources connect only after rights/licence verification ($0-compliant, link-out first).
          </Text>
        </View>

        <Link href="/sports" style={styles.link}>View sports directory →</Link>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B0F14' },
  container: { padding: 24, paddingBottom: 48 },
  eyebrow: { color: '#3DDC97', fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 10 },
  title: { color: '#F5F7FA', fontSize: 42, fontWeight: '800' },
  accent: { color: '#3DDC97' },
  tagline: { color: '#A7B3C2', fontSize: 16, marginTop: 6, marginBottom: 16 },
  body: { color: '#A7B3C2', fontSize: 16, lineHeight: 24, marginBottom: 20 },
  grid: { gap: 12 },
  card: { backgroundColor: '#121923', borderColor: '#243041', borderWidth: 1, borderRadius: 14, padding: 16 },
  pill: { color: '#4EA1FF', fontSize: 11, fontWeight: '700', marginBottom: 6, letterSpacing: 0.5 },
  cardTitle: { color: '#F5F7FA', fontSize: 17, fontWeight: '700', marginBottom: 6 },
  cardBody: { color: '#A7B3C2', fontSize: 14, lineHeight: 21 },
  status: { marginTop: 20, backgroundColor: '#0F1620', borderColor: '#243041', borderWidth: 1, borderRadius: 12, padding: 16 },
  statusTitle: { color: '#F5F7FA', fontWeight: '700', marginBottom: 6 },
  statusBody: { color: '#A7B3C2', lineHeight: 21 },
  link: { marginTop: 20, color: '#3DDC97', fontWeight: '700', fontSize: 16 },
});
