import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Parking Requests' }} />
      <Stack.Screen name="requests/[id]" options={{ title: 'Request Detail' }} />
    </Stack>
  );
}
