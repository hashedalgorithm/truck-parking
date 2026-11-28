import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { colors, layout, spacing, typography } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';

interface DrawerProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function Drawer({ visible, title, onClose, children, footer }: DrawerProps) {
  const { isWide } = useLayout();
  const content = (
    <>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        style={styles.scroll}
      >
        {children}
      </ScrollView>
      {footer}
    </>
  );

  return isWide ? (
    <Modal animationType="fade" onRequestClose={onClose} transparent visible={visible}>
      <View style={styles.root}>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={styles.scrim} />
        <View
          accessibilityLabel={title}
          accessibilityViewIsModal
          aria-modal
          role="dialog"
          style={styles.side}
        >
          {content}
        </View>
      </View>
    </Modal>
  ) : (
    <BottomSheet visible={visible} onClose={onClose}>
      {content}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  side: {
    width: '100%',
    maxWidth: layout.drawerWidth,
    height: '100%',
    padding: spacing.xl,
    gap: spacing.lg,
    backgroundColor: colors.surface,
  },
  title: { ...typography.heading, color: colors.text },
  scroll: { flexShrink: 1, marginHorizontal: -spacing.xs },
  body: { gap: spacing.lg, padding: spacing.xs },
});
