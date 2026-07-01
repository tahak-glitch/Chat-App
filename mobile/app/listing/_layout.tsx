import { Stack } from 'expo-router';

export default function ListingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="[id]" />
      <Stack.Screen name="create" options={{ presentation: 'modal' }} />
      <Stack.Screen name="mine" />
      <Stack.Screen name="bookmarks" />
    </Stack>
  );
}
