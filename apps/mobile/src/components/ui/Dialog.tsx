import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { colors, layout, radii, spacing } from '@/constants/theme';

interface DialogProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function Dialog({ visible, onClose, children }: DialogProps) {
  return (
    <Modal animationType="fade" onRequestClose={onClose} transparent visible={visible}>
      <View style={styles.root}>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={styles.scrim} />
        <View accessibilityViewIsModal style={styles.dialog}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  dialog: {
    width: '100%',
    maxWidth: layout.dialogMaxWidth,
    backgroundColor: colors.surface,
    borderRadius: radii.dialog,
    padding: spacing.xl,
    gap: spacing.md,
  },
});
