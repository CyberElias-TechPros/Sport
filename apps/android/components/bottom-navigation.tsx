import { Link, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const tabs = [
  { href: '/', label: 'Home', icon: '⌂' },
  { href: '/live', label: 'Live', icon: '◉' },
  { href: '/sports', label: 'Discover', icon: '◇' },
  { href: '/communities', label: 'Community', icon: '◌' },
  { href: '/auth', label: 'Profile', icon: '○' },
] as const;

export function BottomNavigation() {
  const pathname = usePathname();
  if (pathname.startsWith('/auth')) return null;

  return (
    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
      <View style={styles.bar} accessibilityRole="tablist" accessibilityLabel="Bottom navigation">
        {tabs.map((tab) => {
          const selected =
            tab.href === '/'
              ? pathname === '/'
              : tab.href === '/live'
                ? ['/live', '/scores', '/fixtures'].includes(pathname) ||
                  pathname.startsWith('/events/')
                : pathname.startsWith(tab.href);
          return (
            <Link key={tab.href} href={tab.href} asChild>
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                style={styles.tab}
              >
                <Text style={[styles.icon, selected && styles.selectedText]}>{tab.icon}</Text>
                <Text style={[styles.label, selected && styles.selectedText]}>{tab.label}</Text>
              </Pressable>
            </Link>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#121923', borderTopWidth: 1, borderTopColor: '#243041' },
  bar: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
    paddingTop: 5,
  },
  tab: {
    minWidth: 58,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  icon: { color: '#A7B3C2', fontSize: 22, lineHeight: 24 },
  label: { color: '#A7B3C2', fontSize: 10, fontWeight: '600' },
  selectedText: { color: '#3DDC97' },
});
