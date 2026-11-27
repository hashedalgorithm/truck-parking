import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button/Button';
import { spacing } from '@/constants/theme';
import { useDetail } from '../../hooks/useDetail';
import { actionFor } from '../../utils/actions';
import { ActionError } from '../ActionError/ActionError';

export function ActionButtons() {
  const { allowedActions, isUpdating, pendingStatus, failedInput, openAction, submit, dialog } =
    useDetail();

  return (
    <View style={styles.container}>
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
  container: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
});
