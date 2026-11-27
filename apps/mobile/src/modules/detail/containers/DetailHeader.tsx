import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBadge } from '@/components/StatusBadge';
import { interaction } from '@/components/ui/interaction';
import { colors, layout, sizes, spacing, typography } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import type { ParkingRequestStatus } from '@truck-parking/shared';

interface DetailHeaderProps {
  status?: ParkingRequestStatus;
}

export function DetailHeader({ status }: DetailHeaderProps) {
  const router = useRouter();
  const { isWide } = useLayout();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={[styles.row, isWide && styles.rowWide]}>
      {isWide ? null : (
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          hitSlop={(sizes.touchTarget - sizes.iconSm) / 2}
          onPress={goBack}
          style={interaction}
        >
          <ArrowLeft size={sizes.iconSm} color={colors.text} />
        </Pressable>
      )}
      <Text style={styles.title}>Request details</Text>
      {isWide && status ? <StatusBadge status={status} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
  },
  rowWide: {
    width: '100%',
    maxWidth: layout.detailMaxWidth + spacing.xl * 2,
    paddingHorizontal: spacing.xl,
  },
  title: { ...typography.heading, color: colors.text, flex: 1 },
});
