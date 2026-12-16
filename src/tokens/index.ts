/**
 * Coconut OS design tokens, from the Coconut OS brand book v1 (2 Dec 2026).
 *
 * Single source of truth. `scripts/build-css.mjs` turns this file into:
 *   dist/tokens.css    CSS custom properties (--cos-*)
 *   dist/tailwind.css  a Tailwind v4 @theme that maps utilities to the same variables
 *   dist/tokens.json   plain JSON for other tools (Figma plugins, emails, native apps)
 *
 * Brand rules:
 *   - Paper and ink do the work: about 90% neutrals, under 10% chartreuse on any screen.
 *   - Chartreuse (signal) means live, selected or the one primary action. It is a fill, never text
 *     or a thin line on paper (1.25:1). On chartreuse, text and icons are always ink.
 *   - Status colours (red, amber, blue) appear only inside data.
 *   - Violet always means AI wrote it, nothing else (team decision, kept from the product file).
 *   - Geist for words, Geist Mono for every computed number. Fallback Inter and JetBrains Mono.
 *   - Grey 500 is the lowest grey allowed for text on paper; grey 400 on ink.
 *   - Amounts always show the currency code first: "PKR 240,000".
 *   - Controls 40 px tall on desktop, 48 px on phones. Sidebar 240 px.
 */

/** Raw palette. Do not use these in components; use `color` (semantic) below. */
export const palette = {
  white: '#FFFFFF',
  black: '#000000',

  ink: '#0B0B0A',
  paper: '#FAFAF7',
  signal: '#C8F04A',
  signalHover: '#B9E33A',
  signal100: '#EEF8CF',
  signal200: '#DDF19A',

  grey50: '#F3F3EF',
  grey100: '#E8E7E1',
  grey150: '#E3E2DB',
  grey200: '#D6D5CE',
  grey300: '#B9B8B0',
  grey400: '#94938B',
  grey500: '#6B6A64',
  grey600: '#52514C',
  grey700: '#3A3935',
  grey800: '#22221F',
  grey900: '#161614',
  soft: '#F1F1EC',

  red: '#B4332B',
  redDark: '#F07A6F',
  red50: '#FBEDEB',
  red200: '#EBC3BF',
  red800: '#922620',

  amber: '#9A5B06',
  amberDark: '#E3A64A',
  amber50: '#FBF1E1',
  amber200: '#EBD3A8',

  blue: '#2C5BA0',
  blueDark: '#86ACE8',
  blue50: '#EAF0F8',
  blue200: '#C3D2E8',

  violet50: '#FBF9FF',
  violet100: '#F2ECFE',
  violet200: '#D9C8FB',
  violet700: '#6D28D9',
  violet800: '#5B21B6',
  // Dark theme AI
  violet300Dark: '#B69CF6',
  violet200Dark: '#C4B0F8',
  violet900Dark: '#251D38',
  violet950Dark: '#1C1727',
  violet800Dark: '#3D2F63',

  whatsapp: '#25D366',
  whatsappBg: '#EFEAE2',
  whatsappOut: '#D9FDD3',
} as const;

const p = palette;

/** Semantic colours. Components only read these. */
export const color = {
  // Text
  text: p.ink,
  textMuted: p.grey500,
  textSecondary: p.grey600,
  textSubtle: p.grey500,
  textInverse: p.paper,
  textLink: p.ink,
  textLinkHover: p.grey700,

  // Surfaces
  bgPage: p.paper,
  bgSurface: p.white,
  bgSubtle: p.soft,
  bgMuted: p.grey100,
  bgInverse: p.ink,
  bgOverlay: 'rgba(11, 11, 10, 0.4)',
  bgSelected: p.soft,
  bgHover: p.soft,

  // Lines
  border: p.grey200,
  borderStrong: p.grey300,
  borderFocus: p.ink,
  borderHover: p.grey500,
  borderSubtle: p.grey150,

  // Actions: the one primary action is chartreuse with ink text
  primary: p.signal,
  primaryHover: p.signalHover,
  primaryText: p.ink,
  disabledBg: p.grey100,
  disabledText: p.grey500,
  // Accent: ink on paper (links, ghost buttons, selected tabs, progress)
  accent: p.ink,
  accentHover: p.grey700,
  accentSoft: p.soft,
  accentBright: p.signal,
  // Signal: live and selected markers (dots, selected rows, the live pill)
  signal: p.signal,
  signalSoft: p.signal100,
  signalBorder: p.signal200,

  // Status (fg / bg / border). Done and paid stay neutral ink: the brand has no green.
  success: p.ink,
  successSoft: p.signal100,
  successBorder: p.signal200,
  warning: p.amber,
  warningSoft: p.amber50,
  warningBorder: p.amber200,
  danger: p.red,
  dangerHover: p.red800,
  dangerSoft: p.red50,
  dangerBorder: p.red200,
  info: p.blue,
  infoSoft: p.blue50,
  infoBorder: p.blue200,
  neutral: p.grey500,
  neutralSoft: p.grey100,
  neutralBorder: p.grey200,

  // AI (violet means AI wrote it; never use it for anything else)
  ai: p.violet700,
  aiHover: p.violet800,
  aiSoft: p.violet100,
  aiSurface: p.violet50,
  aiBorder: p.violet200,
  aiText: p.white,

  // Toast / snackbar
  toastBg: p.ink,
  toastText: p.paper,
  toastAction: p.signal,
  toastMuted: p.grey300,
  toastTrack: p.grey800,
  toastError: p.redDark,

  // Charts: ink first, then greys; chartreuse only for the live or selected series
  chart1: p.ink,
  chart2: p.grey400,
  chart3: p.grey200,
  chartLive: p.signal,

  // Channels
  whatsapp: p.whatsapp,
  whatsappBg: p.whatsappBg,
  whatsappOut: p.whatsappOut,
} as const;

/** Dark theme: ink ground, paper text, grey 900 surfaces, chartreuse unchanged. */
export const colorDark = {
  text: p.paper,
  textMuted: p.grey400,
  textSecondary: p.grey300,
  textSubtle: p.grey400,
  textInverse: p.ink,
  textLink: p.paper,
  textLinkHover: p.grey200,
  bgPage: p.ink,
  bgSurface: p.grey900,
  bgSubtle: p.grey900,
  bgMuted: p.grey800,
  bgInverse: p.paper,
  bgOverlay: 'rgba(0, 0, 0, 0.6)',
  bgSelected: p.grey800,
  bgHover: p.grey800,
  border: '#2A2A26',
  borderStrong: p.grey700,
  borderFocus: p.paper,
  borderHover: p.grey400,
  borderSubtle: p.grey800,
  disabledBg: p.grey800,
  disabledText: p.grey400,
  accent: p.paper,
  accentHover: p.grey200,
  accentSoft: p.grey800,
  success: p.paper,
  successSoft: 'rgba(200, 240, 74, 0.14)',
  successBorder: 'rgba(200, 240, 74, 0.32)',
  warning: p.amberDark,
  warningSoft: 'rgba(227, 166, 74, 0.12)',
  warningBorder: 'rgba(227, 166, 74, 0.32)',
  danger: p.redDark,
  dangerSoft: 'rgba(240, 122, 111, 0.12)',
  dangerBorder: 'rgba(240, 122, 111, 0.32)',
  info: p.blueDark,
  infoSoft: 'rgba(134, 172, 232, 0.12)',
  infoBorder: 'rgba(134, 172, 232, 0.32)',
  neutral: p.grey400,
  neutralSoft: p.grey800,
  neutralBorder: p.grey700,
  toastBg: p.paper,
  toastText: p.ink,
  toastMuted: p.grey600,
  toastTrack: p.grey200,
  toastError: p.red,
  chart1: p.paper,
  chart2: p.grey500,
  chart3: p.grey700,
  signalSoft: 'rgba(200, 240, 74, 0.14)',
  signalBorder: 'rgba(200, 240, 74, 0.32)',
  dangerHover: p.red50,
  ai: p.violet300Dark,
  aiHover: p.violet200Dark,
  aiSoft: p.violet900Dark,
  aiSurface: p.violet950Dark,
  aiBorder: p.violet800Dark,
  aiText: p.ink,
  whatsappBg: p.grey900,
  whatsappOut: '#1F3A2A',
} as const satisfies Partial<Record<keyof typeof color, string>>;

export const font = {
  sans: "Geist, Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  display: "Geist, Inter, ui-sans-serif, system-ui, sans-serif",
  mono: "'Geist Mono', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  arabic: "'Noto Sans Arabic', Geist, ui-sans-serif, sans-serif",
  urdu: "'Noto Nastaliq Urdu', 'Noto Sans Arabic', serif",
} as const;

export const fontWeight = { regular: 400, medium: 500, semibold: 600, bold: 700 } as const;

/**
 * Type scale from the brand book: Display 56/60, H1 40/44, H2 28/34, Body 15/22, Small 13/18, Mono 15/22.
 * App sizes in between (section, heading, label) follow the same 600-weight, tight-tracking rules.
 */
export const text = {
  display: { size: '56px', lineHeight: '60px', tracking: '-0.035em', weight: 600, family: 'display' },
  h1: { size: '40px', lineHeight: '44px', tracking: '-0.03em', weight: 600, family: 'display' },
  title: { size: '28px', lineHeight: '34px', tracking: '-0.02em', weight: 600, family: 'display' },
  section: { size: '20px', lineHeight: '26px', tracking: '-0.015em', weight: 600, family: 'display' },
  heading: { size: '16px', lineHeight: '22px', tracking: '-0.01em', weight: 600, family: 'sans' },
  body: { size: '15px', lineHeight: '22px', tracking: '0', weight: 400, family: 'sans' },
  label: { size: '13px', lineHeight: '18px', tracking: '0', weight: 500, family: 'sans' },
  small: { size: '13px', lineHeight: '18px', tracking: '0', weight: 400, family: 'sans' },
  overline: { size: '12px', lineHeight: '16px', tracking: '0.04em', weight: 500, family: 'sans' },
  mono: { size: '15px', lineHeight: '22px', tracking: '-0.01em', weight: 500, family: 'mono' },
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

/** Brand book: 6 for inputs and chips, 10 for buttons and cards, 16 for panels, full round for pills and progress. */
export const radius = {
  none: '0px',
  xs: '4px',
  sm: '6px',
  input: '6px',
  control: '10px',
  toast: '10px',
  card: '10px',
  panel: '16px',
  sheet: '20px',
  full: '999px',
} as const;

export const shadow = {
  none: 'none',
  xs: '0 1px 2px rgba(11, 11, 10, 0.06)',
  sm: '0 1px 3px rgba(11, 11, 10, 0.08), 0 1px 2px rgba(11, 11, 10, 0.04)',
  md: '0 12px 32px rgba(11, 11, 10, 0.16)',
  lg: '0 24px 48px rgba(11, 11, 10, 0.16), 0 4px 12px rgba(11, 11, 10, 0.08)',
  segment: '0 1px 2px rgba(11, 11, 10, 0.12)',
  thumb: '0 1px 2px rgba(11, 11, 10, 0.2)',
  pinned: '6px 0 8px -6px rgba(11, 11, 10, 0.18)',
  focus: '0 0 0 3px rgba(11, 11, 10, 0.16)',
  focusDanger: '0 0 0 3px rgba(180, 51, 43, 0.22)',
} as const;

/** Sizes that the layout rules fix. */
export const size = {
  controlSm: '32px',
  control: '40px',
  controlLg: '48px',
  controlTouch: '48px',
  rowCompact: '40px',
  row: '48px',
  sidebar: '248px',
  sidebarCollapsed: '64px',
  topbar: '56px',
  content: '1280px',
  website: '1240px',
  readingMeasure: '72ch',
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
  durationFast: '150ms',
  duration: '220ms',
  durationSlow: '300ms',
  /** The three dots pulse while something computes: 1.2 s cycle, 160 ms stagger. */
  pulse: '1.2s',
  pulseStagger: '160ms',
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
  colorDark,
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
