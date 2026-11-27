import { Platform, useWindowDimensions } from 'react-native';
import { layout } from '@/constants/theme';

const isWeb = Platform.OS === 'web';

export function useLayout() {
  const { width } = useWindowDimensions();
  const isWide = isWeb && width >= layout.splitBreakpoint;
  const listPaneWidth = width >= layout.wideBreakpoint ? layout.listPaneWide : layout.listPaneSplit;
  return { isWeb, isWide, listPaneWidth };
}
