# Tokens

_Generated from `src/tokens/index.ts` by `node scripts/gen-token-docs.mjs`. Do not edit by hand._

Use tokens three ways:

- **CSS**: `var(--cos-color-accent)` (from `styles.css` or `tokens.css`)
- **Tailwind v4**: `bg-accent`, `text-text-muted`, `rounded-card`, `shadow-md` (from `tailwind.css`)
- **JS/TS**: `import { tokens, colorVar } from '@coconutos/ui/tokens'`; `colorVar('accent')` gives the CSS variable

Components only use **semantic** colours. The raw palette is there for charts and illustrations.

## Semantic colours

| Token | CSS variable | Tailwind | Value |
| --- | --- | --- | --- |
| `text` | `--cos-color-text` | `*-text` | `#0B0B0A` |
| `textMuted` | `--cos-color-text-muted` | `*-text-muted` | `#6B6A64` |
| `textSecondary` | `--cos-color-text-secondary` | `*-text-secondary` | `#52514C` |
| `textSubtle` | `--cos-color-text-subtle` | `*-text-subtle` | `#6B6A64` |
| `textInverse` | `--cos-color-text-inverse` | `*-text-inverse` | `#FAFAF7` |
| `textLink` | `--cos-color-text-link` | `*-text-link` | `#0B0B0A` |
| `textLinkHover` | `--cos-color-text-link-hover` | `*-text-link-hover` | `#3A3935` |
| `bgPage` | `--cos-color-bg-page` | `*-bg-page` | `#FAFAF7` |
| `bgSurface` | `--cos-color-bg-surface` | `*-bg-surface` | `#FFFFFF` |
| `bgSubtle` | `--cos-color-bg-subtle` | `*-bg-subtle` | `#F1F1EC` |
| `bgMuted` | `--cos-color-bg-muted` | `*-bg-muted` | `#E8E7E1` |
| `bgInverse` | `--cos-color-bg-inverse` | `*-bg-inverse` | `#0B0B0A` |
| `bgOverlay` | `--cos-color-bg-overlay` | `*-bg-overlay` | `rgba(11, 11, 10, 0.4)` |
| `bgSelected` | `--cos-color-bg-selected` | `*-bg-selected` | `#F1F1EC` |
| `bgHover` | `--cos-color-bg-hover` | `*-bg-hover` | `#F1F1EC` |
| `border` | `--cos-color-border` | `*-border` | `#D6D5CE` |
| `borderStrong` | `--cos-color-border-strong` | `*-border-strong` | `#B9B8B0` |
| `borderFocus` | `--cos-color-border-focus` | `*-border-focus` | `#0B0B0A` |
| `borderHover` | `--cos-color-border-hover` | `*-border-hover` | `#6B6A64` |
| `borderSubtle` | `--cos-color-border-subtle` | `*-border-subtle` | `#E3E2DB` |
| `primary` | `--cos-color-primary` | `*-primary` | `#C8F04A` |
| `primaryHover` | `--cos-color-primary-hover` | `*-primary-hover` | `#B9E33A` |
| `primaryText` | `--cos-color-primary-text` | `*-primary-text` | `#0B0B0A` |
| `disabledBg` | `--cos-color-disabled-bg` | `*-disabled-bg` | `#E8E7E1` |
| `disabledText` | `--cos-color-disabled-text` | `*-disabled-text` | `#6B6A64` |
| `accent` | `--cos-color-accent` | `*-accent` | `#0B0B0A` |
| `accentHover` | `--cos-color-accent-hover` | `*-accent-hover` | `#3A3935` |
| `accentSoft` | `--cos-color-accent-soft` | `*-accent-soft` | `#F1F1EC` |
| `accentBright` | `--cos-color-accent-bright` | `*-accent-bright` | `#C8F04A` |
| `signal` | `--cos-color-signal` | `*-signal` | `#C8F04A` |
| `signalSoft` | `--cos-color-signal-soft` | `*-signal-soft` | `#EEF8CF` |
| `signalBorder` | `--cos-color-signal-border` | `*-signal-border` | `#DDF19A` |
| `success` | `--cos-color-success` | `*-success` | `#0B0B0A` |
| `successSoft` | `--cos-color-success-soft` | `*-success-soft` | `#EEF8CF` |
| `successBorder` | `--cos-color-success-border` | `*-success-border` | `#DDF19A` |
| `warning` | `--cos-color-warning` | `*-warning` | `#9A5B06` |
| `warningSoft` | `--cos-color-warning-soft` | `*-warning-soft` | `#FBF1E1` |
| `warningBorder` | `--cos-color-warning-border` | `*-warning-border` | `#EBD3A8` |
| `danger` | `--cos-color-danger` | `*-danger` | `#B4332B` |
| `dangerHover` | `--cos-color-danger-hover` | `*-danger-hover` | `#922620` |
| `dangerSoft` | `--cos-color-danger-soft` | `*-danger-soft` | `#FBEDEB` |
| `dangerBorder` | `--cos-color-danger-border` | `*-danger-border` | `#EBC3BF` |
| `info` | `--cos-color-info` | `*-info` | `#2C5BA0` |
| `infoSoft` | `--cos-color-info-soft` | `*-info-soft` | `#EAF0F8` |
| `infoBorder` | `--cos-color-info-border` | `*-info-border` | `#C3D2E8` |
| `neutral` | `--cos-color-neutral` | `*-neutral` | `#6B6A64` |
| `neutralSoft` | `--cos-color-neutral-soft` | `*-neutral-soft` | `#E8E7E1` |
| `neutralBorder` | `--cos-color-neutral-border` | `*-neutral-border` | `#D6D5CE` |
| `ai` | `--cos-color-ai` | `*-ai` | `#6D28D9` |
| `aiHover` | `--cos-color-ai-hover` | `*-ai-hover` | `#5B21B6` |
| `aiSoft` | `--cos-color-ai-soft` | `*-ai-soft` | `#F2ECFE` |
| `aiSurface` | `--cos-color-ai-surface` | `*-ai-surface` | `#FBF9FF` |
| `aiBorder` | `--cos-color-ai-border` | `*-ai-border` | `#D9C8FB` |
| `aiText` | `--cos-color-ai-text` | `*-ai-text` | `#FFFFFF` |
| `toastBg` | `--cos-color-toast-bg` | `*-toast-bg` | `#0B0B0A` |
| `toastText` | `--cos-color-toast-text` | `*-toast-text` | `#FAFAF7` |
| `toastAction` | `--cos-color-toast-action` | `*-toast-action` | `#C8F04A` |
| `toastMuted` | `--cos-color-toast-muted` | `*-toast-muted` | `#B9B8B0` |
| `toastTrack` | `--cos-color-toast-track` | `*-toast-track` | `#22221F` |
| `toastError` | `--cos-color-toast-error` | `*-toast-error` | `#F07A6F` |
| `chart1` | `--cos-color-chart1` | `*-chart1` | `#0B0B0A` |
| `chart2` | `--cos-color-chart2` | `*-chart2` | `#94938B` |
| `chart3` | `--cos-color-chart3` | `*-chart3` | `#D6D5CE` |
| `chartLive` | `--cos-color-chart-live` | `*-chart-live` | `#C8F04A` |
| `whatsapp` | `--cos-color-whatsapp` | `*-whatsapp` | `#25D366` |
| `whatsappBg` | `--cos-color-whatsapp-bg` | `*-whatsapp-bg` | `#EFEAE2` |
| `whatsappOut` | `--cos-color-whatsapp-out` | `*-whatsapp-out` | `#D9FDD3` |

### What the colours mean

- **Palm green** (`accent`, `success`): money in, progress, done, selected nav.
- **Near-black** (`primary`): the one main button in an area.
- **Violet** (`ai*`): only for things AI wrote or does. Never for anything else.
- **Amber** (`warning`): waiting, needs a decision, due soon, part paid, disputed.
- **Red** (`danger`): overdue, failed, destructive.
- **Blue** (`info`): being checked, neutral information, links inside info notes.

## Palette

| Token | CSS variable | Value |
| --- | --- | --- |
| `white` | `--cos-palette-white` | `#FFFFFF` |
| `black` | `--cos-palette-black` | `#000000` |
| `ink` | `--cos-palette-ink` | `#0B0B0A` |
| `paper` | `--cos-palette-paper` | `#FAFAF7` |
| `signal` | `--cos-palette-signal` | `#C8F04A` |
| `signalHover` | `--cos-palette-signal-hover` | `#B9E33A` |
| `signal100` | `--cos-palette-signal100` | `#EEF8CF` |
| `signal200` | `--cos-palette-signal200` | `#DDF19A` |
| `grey50` | `--cos-palette-grey50` | `#F3F3EF` |
| `grey100` | `--cos-palette-grey100` | `#E8E7E1` |
| `grey150` | `--cos-palette-grey150` | `#E3E2DB` |
| `grey200` | `--cos-palette-grey200` | `#D6D5CE` |
| `grey300` | `--cos-palette-grey300` | `#B9B8B0` |
| `grey400` | `--cos-palette-grey400` | `#94938B` |
| `grey500` | `--cos-palette-grey500` | `#6B6A64` |
| `grey600` | `--cos-palette-grey600` | `#52514C` |
| `grey700` | `--cos-palette-grey700` | `#3A3935` |
| `grey800` | `--cos-palette-grey800` | `#22221F` |
| `grey900` | `--cos-palette-grey900` | `#161614` |
| `soft` | `--cos-palette-soft` | `#F1F1EC` |
| `red` | `--cos-palette-red` | `#B4332B` |
| `redDark` | `--cos-palette-red-dark` | `#F07A6F` |
| `red50` | `--cos-palette-red50` | `#FBEDEB` |
| `red200` | `--cos-palette-red200` | `#EBC3BF` |
| `red800` | `--cos-palette-red800` | `#922620` |
| `amber` | `--cos-palette-amber` | `#9A5B06` |
| `amberDark` | `--cos-palette-amber-dark` | `#E3A64A` |
| `amber50` | `--cos-palette-amber50` | `#FBF1E1` |
| `amber200` | `--cos-palette-amber200` | `#EBD3A8` |
| `blue` | `--cos-palette-blue` | `#2C5BA0` |
| `blueDark` | `--cos-palette-blue-dark` | `#86ACE8` |
| `blue50` | `--cos-palette-blue50` | `#EAF0F8` |
| `blue200` | `--cos-palette-blue200` | `#C3D2E8` |
| `violet50` | `--cos-palette-violet50` | `#FBF9FF` |
| `violet100` | `--cos-palette-violet100` | `#F2ECFE` |
| `violet200` | `--cos-palette-violet200` | `#D9C8FB` |
| `violet700` | `--cos-palette-violet700` | `#6D28D9` |
| `violet800` | `--cos-palette-violet800` | `#5B21B6` |
| `violet300Dark` | `--cos-palette-violet300-dark` | `#B69CF6` |
| `violet200Dark` | `--cos-palette-violet200-dark` | `#C4B0F8` |
| `violet900Dark` | `--cos-palette-violet900-dark` | `#251D38` |
| `violet950Dark` | `--cos-palette-violet950-dark` | `#1C1727` |
| `violet800Dark` | `--cos-palette-violet800-dark` | `#3D2F63` |
| `whatsapp` | `--cos-palette-whatsapp` | `#25D366` |
| `whatsappBg` | `--cos-palette-whatsapp-bg` | `#EFEAE2` |
| `whatsappOut` | `--cos-palette-whatsapp-out` | `#D9FDD3` |

## Type

| Style | Class | Size / line | Weight | Tracking | Family |
| --- | --- | --- | --- | --- | --- |
| `display` | `.cos-text-display` | 56px / 60px | 600 | -0.035em | display |
| `h1` | `.cos-text-h1` | 40px / 44px | 600 | -0.03em | display |
| `title` | `.cos-text-title` | 28px / 34px | 600 | -0.02em | display |
| `section` | `.cos-text-section` | 20px / 26px | 600 | -0.015em | display |
| `heading` | `.cos-text-heading` | 16px / 22px | 600 | -0.01em | sans |
| `body` | `.cos-text-body` | 15px / 22px | 400 | 0 | sans |
| `label` | `.cos-text-label` | 13px / 18px | 500 | 0 | sans |
| `small` | `.cos-text-small` | 13px / 18px | 400 | 0 | sans |
| `overline` | `.cos-text-overline` | 12px / 16px | 500 | 0.04em | sans |
| `mono` | `.cos-text-mono` | 15px / 22px | 500 | -0.01em | mono |

Fonts: `--cos-font-sans` = Geist, Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; `--cos-font-display` = Geist, Inter, ui-sans-serif, system-ui, sans-serif; `--cos-font-mono` = 'Geist Mono', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace; `--cos-font-arabic` = 'Noto Sans Arabic', Geist, ui-sans-serif, sans-serif; `--cos-font-urdu` = 'Noto Nastaliq Urdu', 'Noto Sans Arabic', serif.

Use `.cos-num` (tabular numbers) for every amount, ID, phone number and countdown.

## Spacing

4 px grid. In Tailwind, `--spacing: 4px`, so `p-4` = 16 px.

| Token | CSS variable | Value |
| --- | --- | --- |
| `0` | `--cos-space-0` | `0px` |
| `1` | `--cos-space-1` | `4px` |
| `2` | `--cos-space-2` | `8px` |
| `3` | `--cos-space-3` | `12px` |
| `4` | `--cos-space-4` | `16px` |
| `5` | `--cos-space-5` | `20px` |
| `6` | `--cos-space-6` | `24px` |
| `7` | `--cos-space-7` | `28px` |
| `8` | `--cos-space-8` | `32px` |
| `10` | `--cos-space-10` | `40px` |
| `12` | `--cos-space-12` | `48px` |
| `16` | `--cos-space-16` | `64px` |
| `0.5` | `--cos-space-0_5` | `2px` |
| `1.5` | `--cos-space-1_5` | `6px` |
| `2.5` | `--cos-space-2_5` | `10px` |
| `3.5` | `--cos-space-3_5` | `14px` |

## Radius

Controls 8, toasts 10, cards 12, panels 16, phone sheets 20, chips full.

| Token | CSS variable | Value |
| --- | --- | --- |
| `none` | `--cos-radius-none` | `0px` |
| `xs` | `--cos-radius-xs` | `4px` |
| `sm` | `--cos-radius-sm` | `6px` |
| `input` | `--cos-radius-input` | `6px` |
| `control` | `--cos-radius-control` | `10px` |
| `toast` | `--cos-radius-toast` | `10px` |
| `card` | `--cos-radius-card` | `10px` |
| `panel` | `--cos-radius-panel` | `16px` |
| `sheet` | `--cos-radius-sheet` | `20px` |
| `full` | `--cos-radius-full` | `999px` |

## Shadow

Cards have a border and no shadow. `md` is for menus, popovers and dialogs.

| Token | CSS variable | Value |
| --- | --- | --- |
| `none` | `--cos-shadow-none` | `none` |
| `xs` | `--cos-shadow-xs` | `0 1px 2px rgba(11, 11, 10, 0.06)` |
| `sm` | `--cos-shadow-sm` | `0 1px 3px rgba(11, 11, 10, 0.08), 0 1px 2px rgba(11, 11, 10, 0.04)` |
| `md` | `--cos-shadow-md` | `0 12px 32px rgba(11, 11, 10, 0.16)` |
| `lg` | `--cos-shadow-lg` | `0 24px 48px rgba(11, 11, 10, 0.16), 0 4px 12px rgba(11, 11, 10, 0.08)` |
| `segment` | `--cos-shadow-segment` | `0 1px 2px rgba(11, 11, 10, 0.12)` |
| `thumb` | `--cos-shadow-thumb` | `0 1px 2px rgba(11, 11, 10, 0.2)` |
| `pinned` | `--cos-shadow-pinned` | `6px 0 8px -6px rgba(11, 11, 10, 0.18)` |
| `focus` | `--cos-shadow-focus` | `0 0 0 3px rgba(11, 11, 10, 0.16)` |
| `focusDanger` | `--cos-shadow-focus-danger` | `0 0 0 3px rgba(180, 51, 43, 0.22)` |

## Sizes

| Token | CSS variable | Value |
| --- | --- | --- |
| `controlSm` | `--cos-size-control-sm` | `32px` |
| `control` | `--cos-size-control` | `40px` |
| `controlLg` | `--cos-size-control-lg` | `48px` |
| `controlTouch` | `--cos-size-control-touch` | `48px` |
| `rowCompact` | `--cos-size-row-compact` | `40px` |
| `row` | `--cos-size-row` | `48px` |
| `sidebar` | `--cos-size-sidebar` | `240px` |
| `sidebarCollapsed` | `--cos-size-sidebar-collapsed` | `64px` |
| `topbar` | `--cos-size-topbar` | `72px` |
| `content` | `--cos-size-content` | `1280px` |
| `website` | `--cos-size-website` | `1240px` |
| `readingMeasure` | `--cos-size-reading-measure` | `72ch` |
| `portalContent` | `--cos-size-portal-content` | `720px` |
| `portalPhone` | `--cos-size-portal-phone` | `390px` |
| `dialogSm` | `--cos-size-dialog-sm` | `480px` |
| `dialogMd` | `--cos-size-dialog-md` | `520px` |
| `dialogLg` | `--cos-size-dialog-lg` | `560px` |
| `dialogXl` | `--cos-size-dialog-xl` | `640px` |
| `drawer` | `--cos-size-drawer` | `480px` |
| `iconSm` | `--cos-size-icon-sm` | `14px` |
| `icon` | `--cos-size-icon` | `16px` |
| `iconLg` | `--cos-size-icon-lg` | `20px` |

## Motion

All animation is cut to 1 ms when the user prefers reduced motion.

| Token | CSS variable | Value |
| --- | --- | --- |
| `durationFast` | `--cos-motion-duration-fast` | `150ms` |
| `duration` | `--cos-motion-duration` | `220ms` |
| `durationSlow` | `--cos-motion-duration-slow` | `300ms` |
| `pulse` | `--cos-motion-pulse` | `1.2s` |
| `pulseStagger` | `--cos-motion-pulse-stagger` | `160ms` |
| `easeOut` | `--cos-motion-ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `easeInOut` | `--cos-motion-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` |

## Layers (z-index)

| Token | CSS variable | Value |
| --- | --- | --- |
| `base` | `--cos-z-base` | `0` |
| `sticky` | `--cos-z-sticky` | `10` |
| `sidebar` | `--cos-z-sidebar` | `20` |
| `topbar` | `--cos-z-topbar` | `30` |
| `dropdown` | `--cos-z-dropdown` | `40` |
| `drawer` | `--cos-z-drawer` | `50` |
| `dialog` | `--cos-z-dialog` | `60` |
| `toast` | `--cos-z-toast` | `70` |
| `tooltip` | `--cos-z-tooltip` | `80` |

## Breakpoints

Portal switches to desktop at `md` (768). Team app side menu becomes a drawer below `lg` (1024).

| Token | CSS variable | Value |
| --- | --- | --- |
| `sm` | `--cos-breakpoint-sm` | `480px` |
| `md` | `--cos-breakpoint-md` | `768px` |
| `lg` | `--cos-breakpoint-lg` | `1024px` |
| `xl` | `--cos-breakpoint-xl` | `1280px` |
| `2xl` | `--cos-breakpoint-2xl` | `1440px` |

