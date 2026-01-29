/**
 * Education Teacher Root Layout
 * Provides theme context for all teacher screens
 */

import { EducationThemeProvider } from '@/contexts/ScopedThemeProviders';
import { Stack } from 'expo-router';

export default function EducationTeacherLayout() {
  return (
    <EducationThemeProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>
    </EducationThemeProvider>
  );
}
