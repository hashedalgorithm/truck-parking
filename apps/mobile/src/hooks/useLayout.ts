import { Platform, useWindowDimensions } from 'react-native';
import { layout } from '@/constants/theme';

export function useLayout() {
  const { width } = useWindowDimensions();
  const isWide = Platform.OS === 'web' && width >= layout.splitBreakpoint;
  const listPaneWidth = width >= layout.wideBreakpoint ? layout.listPaneWide : layout.listPaneSplit;
  return { isWide, listPaneWidth };
}
