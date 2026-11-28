import type { ParkingRequestStatus } from '@truck-parking/shared';

export const colors = {
  bg: '#F4F6F8',
  surface: '#FFFFFF',
  border: '#D9DEE5',
  text: '#14202B',
  text2: '#5A6978',
  text3: '#8793A0',
  placeholder: '#6B7785',
  primary: '#1F5FBF',
  primaryBg: '#E8F0FC',
  primaryBorder: '#A9C2EC',
  danger: '#C62828',
  dangerBg: '#FDE8E8',
  success: '#1E7B45',
  disabled: '#C9D1DA',
  skeleton: '#E3E8ED',
  onPrimary: '#FFFFFF',
  scrim: 'rgba(20, 32, 43, 0.4)',
} as const;

export const statusColors: Record<ParkingRequestStatus, { bg: string; text: string }> = {
  pending: { bg: '#FFF1D6', text: '#7A4A00' },
  approved: { bg: '#DCEBFF', text: '#124A9C' },
  rejected: { bg: '#FDE0E0', text: '#9B1C1C' },
  checked_in: { bg: '#DAF3E3', text: '#11632F' },
  checked_out: { bg: '#E6E9ED', text: '#46525F' },
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radii = { pill: 999, card: 12, control: 8, tag: 6, dialog: 16, sheet: 20 } as const;

export const sizes = {
  control: 48,
  buttonMinWidth: 160,
  touchTarget: 48,
  chip: 36,
  iconButton: 44,
  iconSm: 20,
  iconLg: 32,
  stateGlyph: 72,
  avatar: 28,
  avatarLg: 56,
  fab: 52,
  sheetHandle: 40,
  badgeIcon: 24,
  iconXs: 16,
} as const;

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const typography = {
  display: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 32 },
  heading: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 28 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  labelStrong: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 },
  labelBold: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20 },
  meta: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  overline: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, letterSpacing: 1 },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
} as const;

export const layout = {
  splitBreakpoint: 768,
  wideBreakpoint: 1024,
  listPaneSplit: 360,
  listPaneWide: 460,
  detailMaxWidth: 600,
  assistantMaxWidth: 720,
  dialogMaxWidth: 440,
  drawerWidth: 440,
  toastWidth: 400,
  optionListMaxHeight: 240,
} as const;
