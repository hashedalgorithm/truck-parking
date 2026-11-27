import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/constants/theme';
import { ActionButtons } from '../ActionButtons/ActionButtons';

export function ActionBar() {
  return (
    <View style={styles.bar}>
      <ActionButtons />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
});
