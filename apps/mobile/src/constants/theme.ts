import type { ParkingRequestStatus } from '@truck-parking/shared';

export const colors = {
  bg: '#F4F6F8',
  surface: '#FFFFFF',
  border: '#D9DEE5',
  text: '#14202B',
  text2: '#5A6978',
  text3: '#8793A0',
  primary: '#1F5FBF',
  primaryBg: '#E8F0FC',
  danger: '#C62828',
  dangerBg: '#FDE8E8',
  success: '#1E7B45',
  disabled: '#C9D1DA',
  skeleton: '#E3E8ED',
  onPrimary: '#FFFFFF',
} as const;

export const statusColors: Record<ParkingRequestStatus, { bg: string; text: string }> = {
  pending: { bg: '#FFF1D6', text: '#7A4A00' },
  approved: { bg: '#DCEBFF', text: '#124A9C' },
  rejected: { bg: '#FDE0E0', text: '#9B1C1C' },
  checked_in: { bg: '#DAF3E3', text: '#11632F' },
  checked_out: { bg: '#E6E9ED', text: '#46525F' },
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radii = { pill: 999, card: 12, control: 8 } as const;

export const controlHeight = 48;

export const typography = {
  display: { fontSize: 24, fontWeight: '700' },
  heading: { fontSize: 20, fontWeight: '600' },
  title: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 16, fontWeight: '400' },
  label: { fontSize: 14, fontWeight: '500' },
  caption: { fontSize: 13, fontWeight: '400' },
} as const;
