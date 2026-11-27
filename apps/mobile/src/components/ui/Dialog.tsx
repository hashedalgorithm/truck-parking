import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { colors, layout, radii, spacing } from '@/constants/theme';

interface DialogProps {
  label: string;
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function Dialog({ label, visible, onClose, children }: DialogProps) {
  return (
    <Modal animationType="fade" onRequestClose={onClose} transparent visible={visible}>
      <View style={styles.root}>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={styles.scrim} />
        <View
          accessibilityLabel={label}
          accessibilityViewIsModal
          aria-modal
          role="dialog"
          style={styles.dialog}
        >
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  dialog: {
    width: '100%',
    maxWidth: layout.dialogMaxWidth,
    maxHeight: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.dialog,
    padding: spacing.xl,
    gap: spacing.md,
  },
});
