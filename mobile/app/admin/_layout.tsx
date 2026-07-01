import { Stack } from 'expo-router';

export default function AdminLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="reports" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="users" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="members" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="audit" options={{ animation: 'slide_from_right' }} />
    </Stack>
  );
}
