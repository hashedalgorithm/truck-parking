import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button/Button';
import { colors, spacing } from '@/constants/theme';
import { useDetail } from '../../hooks/useDetail';
import { actionFor } from '../../utils/actions';
import { ActionError } from '../ActionError/ActionError';

export function ActionBar() {
  const { allowedActions, isUpdating, pendingStatus, failedInput, openAction, submit, dialog } =
    useDetail();

  return (
    <View style={styles.bar}>
      {failedInput && !isUpdating ? <ActionError input={failedInput} onRetry={submit} /> : null}
      <View style={styles.row}>
        {allowedActions.map((target) => {
          const { label, variant } = actionFor(target);
          return (
            <Button
              key={target}
              label={label}
              variant={variant}
              loading={pendingStatus === target && !dialog}
              disabled={isUpdating}
              onPress={() => openAction(target)}
              style={styles.action}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    padding: spacing.lg,
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  row: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
});
