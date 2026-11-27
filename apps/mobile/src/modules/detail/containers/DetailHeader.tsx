import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBadge } from '@/components/StatusBadge/StatusBadge';
import { colors, sizes, spacing, typography } from '@/constants/theme';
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
    <View style={styles.row}>
      {isWide ? null : (
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          hitSlop={(sizes.touchTarget - sizes.iconSm) / 2}
          onPress={goBack}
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
  title: { ...typography.heading, color: colors.text, flex: 1 },
});
