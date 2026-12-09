import { colors, radii, spacing } from '@ph/shared';
import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export { colors, radii, spacing };

/** Font family names registered in app/_layout.tsx (same typefaces as the website). */
export const font = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
  serif: 'Fraunces_400Regular',
  serifItalic: 'Fraunces_600SemiBold_Italic',
} as const;

export const type = {
  display: { fontFamily: font.extrabold, fontSize: 32, lineHeight: 36, letterSpacing: -1, color: colors.ink },
  accent: { fontFamily: font.serifItalic, color: colors.goldText, letterSpacing: -0.5 },
  title: { fontFamily: font.extrabold, fontSize: 22, lineHeight: 28, letterSpacing: -0.4, color: colors.ink },
  heading: { fontFamily: font.extrabold, fontSize: 17, lineHeight: 22, color: colors.ink },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 23, color: colors.body },
  small: { fontFamily: font.medium, fontSize: 13, lineHeight: 18, color: colors.muted },
  eyebrow: { fontFamily: font.extrabold, fontSize: 11, letterSpacing: 1.8, textTransform: 'uppercase', color: colors.goldText },
  label: { fontFamily: font.bold, fontSize: 13, color: colors.ink },
} satisfies Record<string, TextStyle>;

/** Soft navy shadow used by cards (matches the web `shadow-card`). */
export const cardShadow: ViewStyle = Platform.select({
  ios: { shadowColor: colors.primary, shadowOpacity: 0.12, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
  android: { elevation: 3, shadowColor: colors.primary },
  default: { boxShadow: '0 10px 30px -18px rgba(30,58,100,0.4)' } as ViewStyle,
})!;

/** Minimum touch target (44 pt iOS / 48 dp Android guidance). */
export const HIT = 44;
