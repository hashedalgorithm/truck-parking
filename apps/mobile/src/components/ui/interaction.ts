import type { PressableStateCallbackType, ViewStyle } from 'react-native';
import { colors } from '@/constants/theme';

type PressableState = PressableStateCallbackType & { focused?: boolean };

export const interaction = (
  { pressed, hovered, focused }: PressableState,
  disabled = false,
  inset = false,
): ViewStyle =>
  disabled
    ? {}
    : {
        cursor: 'pointer',
        opacity: pressed ? 0.85 : hovered ? 0.92 : 1,
        ...(focused && {
          outlineStyle: 'solid',
          outlineWidth: 2,
          outlineColor: colors.primary,
          outlineOffset: inset ? -2 : 2,
        }),
      };
