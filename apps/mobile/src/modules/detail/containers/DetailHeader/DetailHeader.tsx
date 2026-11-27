import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, sizes, spacing, typography } from '@/constants/theme';

export function DetailHeader() {
  const router = useRouter();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityLabel="Back"
        accessibilityRole="button"
        hitSlop={(sizes.touchTarget - sizes.iconSm) / 2}
        onPress={goBack}
      >
        <ArrowLeft size={sizes.iconSm} color={colors.text} />
      </Pressable>
      <Text style={styles.title}>Request details</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  title: { ...typography.heading, color: colors.text },
});
