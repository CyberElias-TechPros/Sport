/** Core palette shared by Sporteefied web and Android interfaces. */
export const colors = {
  background: '#0B0F14',
  surface: '#121923',
  surfaceRaised: '#182131',
  surfaceSubtle: '#0D141C',
  text: '#F5F7FA',
  textMuted: '#A7B3C2',
  textSubtle: '#748298',
  border: '#243041',
  borderSubtle: '#36465E',
  borderWarning: '#5B472D',
  borderWarningStrong: '#805B2E',
  accent: '#3DDC97',
  accentBlue: '#4EA1FF',
  danger: '#FF5A5A',
  warning: '#FFB454',
} as const;

export const typography = {
  family: {
    display: 'Plus Jakarta Sans',
    body: 'Manrope',
    mono: 'Source Code Pro',
  },
  size: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 24,
    display: 32,
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extraBold: '800',
  },
} as const;

export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  pill: 999,
} as const;

export const designTokens = { colors, typography, spacing, radii } as const;
export type ColorToken = keyof typeof colors;
export type DesignTokens = typeof designTokens;
