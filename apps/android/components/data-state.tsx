import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@sporteefied/design-tokens';

export function DataState({
  title,
  description,
  tone = 'neutral',
}: {
  title: string;
  description: string;
  tone?: 'neutral' | 'warning';
}) {
  const warning = tone === 'warning';
  return (
    <View
      style={[styles.container, warning && styles.warningContainer]}
      accessibilityRole="summary"
    >
      <View style={[styles.iconWrap, warning && styles.warningIconWrap]}>
        <Text style={[styles.icon, warning && styles.warningIcon]}>{warning ? '!' : '·'}</Text>
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surfaceSubtle,
  },
  warningContainer: { borderColor: colors.borderWarning },
  iconWrap: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 20,
  },
  warningIconWrap: { borderColor: colors.borderWarningStrong },
  icon: { color: colors.accentBlue, fontSize: 17, fontWeight: '800' },
  warningIcon: { color: colors.warning },
  copy: { flex: 1, gap: 4 },
  title: { color: colors.text, fontSize: 14, fontWeight: '700' },
  description: { color: colors.textMuted, fontSize: 13, lineHeight: 20 },
});
