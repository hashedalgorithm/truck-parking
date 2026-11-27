import type { ParkingRequest } from '@truck-parking/shared';
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const _typeCheck: Pick<ParkingRequest, 'id'> | undefined = id ? { id } : undefined;
  void _typeCheck;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Detail</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '600' },
});
