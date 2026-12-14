import { SafeAreaView } from 'react-native-safe-area-context';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DataState } from '../components/data-state';

export default function CommunitiesScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>FAN COMMUNITIES</Text>
            <Text style={styles.title}>Find your people</Text>
          </View>
          <Text style={styles.status}>Not open yet</Text>
        </View>

        <View style={styles.feature}>
          <Text style={styles.featureMark} accessibilityElementsHidden>
            ◎
          </Text>
          <Text style={styles.featureEyebrow}>COMMUNITY STATUS</Text>
          <Text style={styles.featureTitle}>Good conversations start with clear rules.</Text>
          <Text style={styles.body}>
            Community publishing, membership, and moderation workflows are not enabled yet. We are
            finalizing rules and reporting tools before opening fan spaces.
          </Text>
          <View style={styles.principles}>
            <Text style={styles.principle}>Respectful discussion</Text>
            <Text style={styles.principle}>Clear reporting</Text>
            <Text style={styles.principle}>Active moderation</Text>
          </View>
        </View>

        <DataState
          title="No communities are listed yet"
          description="There are no live community feeds or member counts to display. Public sport and news content remains available to browse without an account."
        />
        <Text style={styles.provenance}>
          Participation and moderation rules will be published before joining is enabled.
        </Text>
        <Link href="/sports" asChild>
          <Pressable style={styles.action}>
            <Text style={styles.actionText}>Browse sports instead →</Text>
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
  status: {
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
  feature: {
    overflow: 'hidden',
    padding: 20,
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 15,
    backgroundColor: '#121923',
  },
  featureMark: {
    width: 45,
    height: 45,
    textAlign: 'center',
    textAlignVertical: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#36465E',
    borderRadius: 12,
    color: '#4EA1FF',
    backgroundColor: '#182131',
    fontSize: 25,
  },
  featureEyebrow: {
    color: '#3DDC97',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  featureTitle: {
    color: '#F5F7FA',
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
    marginBottom: 7,
  },
  body: { color: '#A7B3C2', fontSize: 13, lineHeight: 20 },
  principles: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 15 },
  principle: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#243041',
    borderRadius: 18,
    paddingHorizontal: 9,
    paddingVertical: 6,
    color: '#A7B3C2',
    fontSize: 9,
    fontWeight: '700',
  },
  provenance: { color: '#748298', fontSize: 11, lineHeight: 18 },
  action: { alignSelf: 'flex-start', paddingVertical: 7 },
  actionText: { color: '#4EA1FF', fontSize: 13, fontWeight: '700' },
});
