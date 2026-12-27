import type { TextStyle } from 'react-native';

/** Values from docs/design/tokens.md. Dark mode only. */
export const colors = {
  bgApp: '#0a0c0e',
  bgSurface: '#14171a',
  bgSurfaceRaised: '#22262a',
  /** Selected chip, tab or day. Green is only for the main action and income. */
  bgSelected: '#3a4046',
  glassFill: '#ffffff14',
  glassFillStrong: '#ffffff29',
  glassStroke: '#ffffff3d',
  borderDefault: '#ffffff1f',
  textPrimary: '#ffffff',
  textSecondary: '#b3b9bf',
  /** At least 4.5:1 on every surface where it is used. */
  textMuted: '#9aa1a8',
  textOnPrimary: '#022c1c',
  brandPrimary: '#32d583',
  brandPrimaryPressed: '#12b76a',
  brandPrimarySubtle: '#32d58329',
  brandGlow: '#32d58366',
  expense: '#f97066',
  income: '#32d583',
  warning: '#fdb022',
  bar: '#2a2f34',
  barSelected: '#4a5157',
  overlayScrim: '#000000a3',
} as const;

export const padding = { none: 0, '2xs': 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, '2xl': 32 } as const;
/** Free space between the content and the edges of the screen; `top`, `bottom` and `footer` are added to the safe area. */
export const screenMargin = { side: padding.xl, top: padding.lg, bottom: padding['2xl'], footer: padding.xl } as const;
export const gap = { '2xs': 4, xs: 8, sm: 12, md: 16, lg: 24, xl: 32 } as const;
export const radius = { none: 0, xs: 8, sm: 12, md: 16, lg: 24, xl: 32, full: 999 } as const;

export const fonts = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  /** Outfit is for numbers and titles only. Small text stays in Nunito. */
  displayLight: 'Outfit_300Light',
  displayMedium: 'Outfit_500Medium',
} as const;

const text = (fontFamily: string, fontSize: number, lineHeight: number, letterSpacing = 0): TextStyle => ({
  fontFamily,
  fontSize,
  lineHeight,
  letterSpacing,
  color: colors.textPrimary,
});

export const type = {
  displayTotal: text(fonts.displayLight, 60, 68, -1.5),
  displayAmount: text(fonts.displayLight, 48, 56, -1),
  titleLarge: text(fonts.displayLight, 32, 40, -0.5),
  titleMedium: text(fonts.displayLight, 26, 32),
  headline: text(fonts.bold, 17, 24),
  body: text(fonts.semibold, 15, 22),
  captionStrong: text(fonts.semibold, 13, 18),
  caption: text(fonts.regular, 13, 18),
  small: text(fonts.semibold, 12, 16),
  label: text(fonts.semibold, 11, 14, 2),
} as const;

/** Shrinks a one-line number once it has more than `maxChars` characters. */
export const fitNumber = (style: { fontSize?: number; lineHeight?: number }, value: string, maxChars: number): TextStyle => ({
  ...style,
  fontSize: Math.floor((style.fontSize ?? 0) * Math.min(1, maxChars / value.length)),
});

export const shadows = {
  glassDrop: '0px 8px 24px -4px #00000047',
  glassInner: 'inset 0px 1px 1px 0px #ffffff73, inset 0px -1px 6px 0px #ffffff1f',
  glassInnerStrong: 'inset 0px 1px 1px 0px #ffffff99, inset 0px -1px 6px 0px #ffffff1f',
  glowDrop: '0px 8px 28px -2px #32d58373',
  glowInner: 'inset 0px 1px 1px 0px #ffffff8c',
} as const;
