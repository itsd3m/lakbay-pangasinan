/**
 * Design tokens for the Lakbay Pangasinan brand — "Capitol Navy & Gold".
 * The web app mirrors these values as CSS variables in apps/web/src/styles/index.css;
 * the mobile app imports them directly. Change a color here AND in that CSS file.
 */
export const colors = {
  /** Capitol navy: buttons, links, small text, app bars (11:1 on white). */
  primary: '#1E3A64',
  primaryHover: '#172E50',
  primaryPressed: '#11233D',
  /** Heritage gold for fills, icons and decoration, and for text on navy/dark photos only (2.7:1 on white). */
  primaryBright: '#C8962E',
  /** Brighter gold for text over dark photo overlays. */
  goldLight: '#E3B350',
  /** Deep gold for gold text on light backgrounds (4.9:1 on white, WCAG AA). */
  goldText: '#96690F',
  goldSoft: '#F7EBD3',
  /** Pale navy tints for chips, icon tiles and selected states. */
  primarySoft: '#E3E9F3',
  primaryTint: '#F2F5FA',
  ink: '#121C2E',
  body: '#4A5568',
  muted: '#647086',
  border: '#DFE5EE',
  borderStrong: '#C9D3E1',
  surface: '#FFFFFF',
  background: '#F5F7FB',
  success: '#1F7A4F',
  successSoft: '#E2F2EA',
  warning: '#A15C00',
  warningSoft: '#FCEFD9',
  danger: '#B9323A',
  dangerSoft: '#FAE4E5',
  overlay: 'rgba(18, 28, 46, 0.6)',
} as const;

export const radii = {
  sm: 8,
  md: 10,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const fonts = {
  sans: 'Plus Jakarta Sans',
  serif: 'Fraunces',
} as const;
