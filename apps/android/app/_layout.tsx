import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#0B0F14' },
          headerTintColor: '#F5F7FA',
          contentStyle: { backgroundColor: '#0B0F14' },
        }}
      />
    </>
  );
}
