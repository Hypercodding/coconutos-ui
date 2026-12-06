/**
 * CoconutOS design tokens.
 *
 * Single source of truth. `scripts/build-css.mjs` turns this file into:
 *   dist/tokens.css    CSS custom properties (--cos-*)
 *   dist/tailwind.css  a Tailwind v4 @theme that maps utilities to the same variables
 *   dist/tokens.json   plain JSON for other tools (Figma plugins, emails, native apps)
 *
 * Rules that come from the design foundations board:
 *   - Green (palm) means money in and progress. Violet always means AI wrote it, nothing else.
 *   - Amounts always show the currency code first: "PKR 240,000".
 *   - Space Grotesk for headings and numbers, Inter for everything else.
 *   - Controls 40 px tall on desktop, 48 px on phones. Table rows 48 px (compact 40 px).
 *   - Content max width 1280 px; side menu 240 px. Client pages are phone-first.
 */

/** Raw palette. Do not use these in components; use `color` (semantic) below. */
export const palette = {
  white: '#FFFFFF',
  black: '#000000',

  palm50: '#F6FAEB',
  palm100: '#EEF6DC',
  palm200: '#D6E6B5',
  palm300: '#B5D27A',
  palm400: '#C8F04A',
  palm600: '#4D7A16',
  palm700: '#3F6212',
  palm800: '#2F4A0D',

  ink900: '#121A16',
  ink800: '#14201B',
  ink700: '#2A3530',
  ink600: '#3F4B45',
  ink500: '#55605A',
  ink400: '#7A847E',
  ink350: '#A3ABA6',
  ink300: '#CBD0C9',
  ink200: '#E4E6E1',
  ink150: '#EEF0EC',
  ink100: '#F6F7F5',
  ink50: '#FAFBF9',

  violet50: '#FBF9FF',
  violet100: '#F2ECFE',
  violet200: '#D9C8FB',
  violet700: '#6D28D9',
  violet800: '#5B21B6',

  amber50: '#FEF3E2',
  amber200: '#F5D9A8',
  amber700: '#B45309',
  amber800: '#92400E',

  red50: '#FDECEC',
  red200: '#F3C4C4',
  red700: '#B91C1C',
  red800: '#991B1B',

  blue50: '#E8EFFD',
  blue200: '#C7D6F8',
  blue700: '#1D4ED8',
  blue800: '#1E40AF',

  mint300: '#9FE0C3',

  whatsapp: '#25D366',
  whatsappBg: '#EFEAE2',
  whatsappOut: '#D9FDD3',
} as const;

const p = palette;

/** Semantic colours. Components only read these. */
export const color = {
  // Text
  text: p.ink800,
  textMuted: p.ink500,
  textSecondary: p.ink600,
  textSubtle: p.ink350,
  textInverse: p.white,
  textLink: p.palm700,
  textLinkHover: p.palm800,

  // Surfaces
  bgPage: p.ink100,
  bgSurface: p.white,
  bgSubtle: p.ink100,
  bgMuted: p.ink150,
  bgInverse: p.ink800,
  bgOverlay: 'rgba(20, 32, 27, 0.4)',
  bgSelected: p.palm50,
  bgHover: p.ink100,

  // Lines
  border: p.ink200,
  borderStrong: p.ink300,
  borderFocus: p.palm700,
  borderHover: p.ink500,
  borderSubtle: p.ink150,

  // Actions
  primary: p.ink900,
  primaryHover: p.ink700,
  disabledBg: p.ink200,
  disabledText: p.ink500,
  primaryText: p.white,
  accent: p.palm700,
  accentHover: p.palm800,
  accentSoft: p.palm100,
  accentBright: p.palm400,

  // Status (fg / bg / border)
  success: p.palm700,
  successSoft: p.palm100,
  successBorder: '#BFDCCB',
  warning: p.amber700,
  warningSoft: p.amber50,
  warningBorder: p.amber200,
  danger: p.red700,
  dangerHover: p.red800,
  dangerSoft: p.red50,
  dangerBorder: p.red200,
  info: p.blue700,
  infoSoft: p.blue50,
  infoBorder: p.blue200,
  neutral: p.ink500,
  neutralSoft: p.ink150,
  neutralBorder: p.ink200,

  // AI (violet means AI wrote it; never use it for anything else)
  ai: p.violet700,
  aiHover: p.violet800,
  aiSoft: p.violet100,
  aiSurface: p.violet50,
  aiBorder: p.violet200,

  // Toast / snackbar
  toastBg: p.ink800,
  toastText: p.white,
  toastAction: p.mint300,
  toastMuted: '#C9D1CC',
  toastTrack: '#2A3832',
  toastError: '#FCA5A5',

  // Channels
  whatsapp: p.whatsapp,
  whatsappBg: p.whatsappBg,
  whatsappOut: p.whatsappOut,
} as const;

export const font = {
  sans: "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  display: "'Space Grotesk', Inter, ui-sans-serif, system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  arabic: "'Noto Sans Arabic', Inter, ui-sans-serif, sans-serif",
  urdu: "'Noto Nastaliq Urdu', 'Noto Sans Arabic', serif",
} as const;

export const fontWeight = { regular: 400, medium: 500, semibold: 600, bold: 700 } as const;

/** Type scale from the foundations board. [size, line-height, letter-spacing, weight, family] */
export const text = {
  display: { size: '32px', lineHeight: '40px', tracking: '-0.02em', weight: 700, family: 'display' },
  title: { size: '24px', lineHeight: '32px', tracking: '-0.01em', weight: 600, family: 'display' },
  section: { size: '20px', lineHeight: '28px', tracking: '-0.01em', weight: 600, family: 'display' },
  heading: { size: '16px', lineHeight: '24px', tracking: '0', weight: 600, family: 'sans' },
  body: { size: '14px', lineHeight: '20px', tracking: '0', weight: 400, family: 'sans' },
  label: { size: '13px', lineHeight: '18px', tracking: '0', weight: 600, family: 'sans' },
  small: { size: '12px', lineHeight: '16px', tracking: '0', weight: 400, family: 'sans' },
  overline: { size: '12px', lineHeight: '16px', tracking: '0.04em', weight: 700, family: 'sans' },
} as const;

/** 4 px grid. */
export const space = {
  0: '0px',
  0.5: '2px',
  1: '4px',
  1.5: '6px',
  2: '8px',
  2.5: '10px',
  3: '12px',
  3.5: '14px',
  4: '16px',
  5: '20px',
  6: '24px',
  7: '28px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
} as const;

/** Radius 8 for controls, 12 for cards, 16 for panels, full for chips. */
export const radius = {
  none: '0px',
  xs: '4px',
  sm: '6px',
  control: '8px',
  toast: '10px',
  card: '12px',
  panel: '16px',
  sheet: '20px',
  full: '999px',
} as const;

export const shadow = {
  none: 'none',
  xs: '0 1px 2px rgba(20, 32, 27, 0.06)',
  sm: '0 1px 3px rgba(20, 32, 27, 0.08), 0 1px 2px rgba(20, 32, 27, 0.04)',
  md: '0 12px 32px rgba(20, 32, 27, 0.16)',
  lg: '0 24px 48px rgba(20, 32, 27, 0.16), 0 4px 12px rgba(20, 32, 27, 0.08)',
  segment: '0 1px 2px rgba(20, 32, 27, 0.12)',
  thumb: '0 1px 2px rgba(20, 32, 27, 0.2)',
  pinned: '6px 0 8px -6px rgba(20, 32, 27, 0.18)',
  focus: '0 0 0 3px rgba(63, 98, 18, 0.28)',
  focusDanger: '0 0 0 3px rgba(185, 28, 28, 0.22)',
} as const;

/** Sizes that the layout rules fix. */
export const size = {
  controlSm: '32px',
  control: '40px',
  controlLg: '48px',
  controlTouch: '48px',
  rowCompact: '40px',
  row: '48px',
  sidebar: '240px',
  sidebarCollapsed: '64px',
  topbar: '72px',
  content: '1280px',
  portalContent: '720px',
  portalPhone: '390px',
  dialogSm: '480px',
  dialogMd: '520px',
  dialogLg: '560px',
  dialogXl: '640px',
  drawer: '480px',
  iconSm: '14px',
  icon: '16px',
  iconLg: '20px',
} as const;

export const motion = {
  durationFast: '120ms',
  duration: '180ms',
  durationSlow: '240ms',
  easeOut: 'cubic-bezier(0.22, 1, 0.36, 1)',
  easeInOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
} as const;

export const zIndex = {
  base: 0,
  sticky: 10,
  sidebar: 20,
  topbar: 30,
  dropdown: 40,
  drawer: 50,
  dialog: 60,
  toast: 70,
  tooltip: 80,
} as const;

export const breakpoint = {
  sm: '480px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1440px',
} as const;

export const tokens = {
  palette,
  color,
  font,
  fontWeight,
  text,
  space,
  radius,
  shadow,
  size,
  motion,
  zIndex,
  breakpoint,
} as const;

export type Tokens = typeof tokens;
export type ColorToken = keyof typeof color;
export type SpaceToken = keyof typeof space;
export type RadiusToken = keyof typeof radius;

/** `colorVar('accent')` → `var(--cos-color-accent)` for inline styles. */
export function colorVar(name: ColorToken): string {
  return `var(--cos-color-${kebab(name)})`;
}

/** Converts camelCase token names to the kebab-case used by the CSS variables. */
export function kebab(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/\./g, '_').toLowerCase();
}

export default tokens;
