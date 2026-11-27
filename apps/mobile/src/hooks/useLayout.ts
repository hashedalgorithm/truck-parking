import { Platform, useWindowDimensions } from 'react-native';
import { layout } from '@/constants/theme';

export function useLayout() {
  const { width } = useWindowDimensions();
  return { isWide: Platform.OS === 'web' && width >= layout.wideBreakpoint };
}
