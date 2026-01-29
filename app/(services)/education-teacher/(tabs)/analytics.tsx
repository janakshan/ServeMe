/**
 * Analytics Screen - Placeholder
 * TODO: Implement performance analytics
 */

import { View, Text, StyleSheet } from 'react-native';
import { useEducationTheme } from '@/contexts/ScopedThemeProviders';

export default function AnalyticsScreen() {
  const { tokens } = useEducationTheme();

  return (
    <View style={[styles.container, { backgroundColor: tokens.colors.background }]}>
      <Text style={[styles.title, { color: tokens.colors.text }]}>Analytics</Text>
      <Text style={[styles.subtitle, { color: tokens.colors.textSecondary }]}>
        Coming soon: Class performance analytics
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
});
