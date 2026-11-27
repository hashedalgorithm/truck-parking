import { PARKING_REQUEST_STATUSES } from '@truck-parking/shared';
import { StyleSheet, Text, View } from 'react-native';

export default function ListScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>List</Text>
      {/* Placeholder: proves the shared package resolves. */}
      <Text>{PARKING_REQUEST_STATUSES.length} statuses known</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '600' },
});
