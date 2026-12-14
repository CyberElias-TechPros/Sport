import { SafeAreaView } from 'react-native-safe-area-context';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AuthStatus } from '../components/auth-status';
import { DataState } from '../components/data-state';

const sports = ['Football', 'Cricket', 'Basketball', 'Tennis', 'Formula 1', 'Athletics'];

function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: string;
}) {
  return (
    <View style={styles.sectionHeading}>
      <View>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {!!action && <Text style={styles.headingStatus}>{action}</Text>}
    </View>
  );
}

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <Text style={styles.brandMark}>S</Text>
            <Text style={styles.brand}>Sporteefied</Text>
          </View>
          <Link href="/search" style={styles.searchLink} accessibilityRole="link">
            Search
          </Link>
        </View>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>GLOBAL SPORTS MEDIA &amp; FAN COMMUNITY</Text>
          <Text style={styles.heroTitle}>
            Every Sport.{'\n'}Every Story.{'\n'}
            <Text style={styles.accent}>Every Fan.</Text>
          </Text>
          <Text style={styles.heroBody}>
            Follow the sports you care about, find trustworthy coverage, and join fan communities as
            they become available.
          </Text>
          <View style={styles.buttonRow}>
            <Link href="/sports" asChild>
              <Pressable style={styles.primaryButton} accessibilityRole="button">
                <Text style={styles.primaryButtonText}>Explore sports →</Text>
              </Pressable>
            </Link>
            <Link href="/news" asChild>
              <Pressable style={styles.secondaryButton} accessibilityRole="button">
                <Text style={styles.secondaryButtonText}>Browse coverage</Text>
              </Pressable>
            </Link>
          </View>
          <View style={styles.accountRow}>
            <AuthStatus />
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="LIVE SCORES" title="Live now" action="Not connected" />
          <DataState
            title="Live data unavailable"
            description="No rights-cleared score provider is connected, so Sporteefied is not showing live scores or invented results."
            tone="warning"
          />
          <Link href="/live" style={styles.textLink}>
            Open live hub →
          </Link>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="FIND YOUR GAME" title="Browse sports" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sportChips}
          >
            {sports.map((sport) => (
              <Link key={sport} href="/sports" style={styles.sportChip}>
                {sport}
              </Link>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="EDITORIAL &amp; VERIFIED SOURCES" title="Top stories" />
          <DataState
            title="Stories will appear here"
            description="External publishers are not enabled until source rights are verified. Available coverage will include attribution, freshness, and a link to the original."
            tone="warning"
          />
          <Link href="/news" style={styles.textLink}>
            Visit news desk →
          </Link>
        </View>

        <View style={styles.section}>
          <SectionHeading eyebrow="SCHEDULE" title="Upcoming fixtures" action="Unavailable" />
          <DataState
            title="Fixture schedule unavailable"
            description="Fixtures will appear after an approved schedule source is configured."
          />
          <Link href="/fixtures" style={styles.textLink}>
            Browse fixtures →
          </Link>
        </View>

        <View style={styles.section}>
          <SectionHeading
            eyebrow="FAN COMMUNITY"
            title="Join the conversation"
            action="Not open yet"
          />
          <DataState
            title="Community features are not open yet"
            description="Community publishing and moderation rules are still being finalized. Public content remains available to browse."
          />
          <Link href="/communities" style={styles.textLink}>
            Community status →
          </Link>
        </View>

        <Text style={styles.footerText}>Sporteefied · Every Sport. Every Story. Every Fan.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B0F14' },
  container: { paddingHorizontal: 18, paddingBottom: 28, gap: 15 },
  topBar: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: {
    width: 31,
    height: 31,
    textAlign: 'center',
    textAlignVertical: 'center',
    overflow: 'hidden',
    borderRadius: 8,
    backgroundColor: '#3DDC97',
    color: '#062312',
    fontWeight: '900',
    fontSize: 17,
  },
  brand: { color: '#F5F7FA', fontSize: 16, fontWeight: '800' },
  searchLink: { color: '#A7B3C2', fontSize: 14, fontWeight: '700', padding: 8 },
  hero: {
    overflow: 'hidden',
    padding: 21,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 16,
    backgroundColor: '#121923',
  },
  eyebrow: {
    color: '#3DDC97',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  heroTitle: {
    color: '#F5F7FA',
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -1.1,
    fontWeight: '900',
    marginTop: 9,
  },
  accent: { color: '#3DDC97' },
  heroBody: { color: '#A7B3C2', fontSize: 14, lineHeight: 21, marginTop: 12 },
  buttonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 18 },
  primaryButton: {
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 13,
    borderRadius: 9,
    backgroundColor: '#3DDC97',
  },
  primaryButtonText: { color: '#062312', fontSize: 13, fontWeight: '800' },
  secondaryButton: {
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#36465E',
    borderRadius: 9,
    backgroundColor: '#182131',
  },
  secondaryButtonText: { color: '#F5F7FA', fontSize: 13, fontWeight: '700' },
  accountRow: { marginTop: 17 },
  section: { gap: 12 },
  sectionHeading: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: { color: '#F5F7FA', fontSize: 18, fontWeight: '800' },
  headingStatus: {
    color: '#FFB454',
    fontSize: 10,
    fontWeight: '700',
    borderWidth: 1,
    borderColor: '#5B472D',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  textLink: {
    alignSelf: 'flex-start',
    color: '#4EA1FF',
    fontSize: 13,
    fontWeight: '700',
    paddingVertical: 2,
  },
  sportChips: { gap: 8, paddingRight: 18 },
  sportChip: {
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 20,
    color: '#A7B3C2',
    backgroundColor: '#121923',
    fontSize: 12,
    fontWeight: '700',
  },
  footerText: { paddingVertical: 15, color: '#748298', textAlign: 'center', fontSize: 11 },
});
