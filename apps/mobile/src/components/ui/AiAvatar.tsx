import { StyleSheet, Text, View } from 'react-native';
import { colors, sizes, typography } from '@/constants/theme';

interface AiAvatarProps {
  large?: boolean;
}

export function AiAvatar({ large = false }: AiAvatarProps) {
  const size = large ? sizes.avatarLg : sizes.avatar;
  return (
    <View
      accessibilityElementsHidden
      style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <Text style={large ? styles.textLarge : styles.text}>AI</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  text: { ...typography.caption, fontWeight: '700', color: colors.onPrimary },
  textLarge: { ...typography.display, color: colors.onPrimary },
});
