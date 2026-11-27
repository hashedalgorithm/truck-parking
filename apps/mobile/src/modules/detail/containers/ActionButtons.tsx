import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { spacing } from '@/constants/theme';
import type { StatusActions } from '@/modules/detail/hooks/useStatusActions';
import { actionFor } from '@/modules/detail/utils/actions';
import { ActionError } from '@/modules/detail/containers/ActionError';

interface ActionButtonsProps {
  actions: StatusActions;
}

export function ActionButtons({ actions }: ActionButtonsProps) {
  const { allowedActions, isUpdating, pendingStatus, failedInput, openAction, submit, dialog } =
    actions;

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
  action: { flex: 1, minWidth: 0 },
});
