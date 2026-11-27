import { View, type DimensionValue, type ViewStyle } from 'react-native';
import { colors, radii } from '@/constants/theme';

interface SkeletonProps {
  width: DimensionValue;
  height: number;
  radius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width, height, radius = radii.control, style }: SkeletonProps) {
  return (
    <View
      style={[{ width, height, borderRadius: radius, backgroundColor: colors.skeleton }, style]}
    />
  );
}
