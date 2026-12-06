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
| `text` | `--cos-color-text` | `*-text` | `#14201B` |
| `textMuted` | `--cos-color-text-muted` | `*-text-muted` | `#55605A` |
| `textSecondary` | `--cos-color-text-secondary` | `*-text-secondary` | `#3F4B45` |
| `textSubtle` | `--cos-color-text-subtle` | `*-text-subtle` | `#A3ABA6` |
| `textInverse` | `--cos-color-text-inverse` | `*-text-inverse` | `#FFFFFF` |
| `textLink` | `--cos-color-text-link` | `*-text-link` | `#3F6212` |
| `textLinkHover` | `--cos-color-text-link-hover` | `*-text-link-hover` | `#2F4A0D` |
| `bgPage` | `--cos-color-bg-page` | `*-bg-page` | `#F6F7F5` |
| `bgSurface` | `--cos-color-bg-surface` | `*-bg-surface` | `#FFFFFF` |
| `bgSubtle` | `--cos-color-bg-subtle` | `*-bg-subtle` | `#F6F7F5` |
| `bgMuted` | `--cos-color-bg-muted` | `*-bg-muted` | `#EEF0EC` |
| `bgInverse` | `--cos-color-bg-inverse` | `*-bg-inverse` | `#14201B` |
| `bgOverlay` | `--cos-color-bg-overlay` | `*-bg-overlay` | `rgba(20, 32, 27, 0.4)` |
| `bgSelected` | `--cos-color-bg-selected` | `*-bg-selected` | `#F6FAEB` |
| `bgHover` | `--cos-color-bg-hover` | `*-bg-hover` | `#F6F7F5` |
| `border` | `--cos-color-border` | `*-border` | `#E4E6E1` |
| `borderStrong` | `--cos-color-border-strong` | `*-border-strong` | `#CBD0C9` |
| `borderFocus` | `--cos-color-border-focus` | `*-border-focus` | `#3F6212` |
| `borderHover` | `--cos-color-border-hover` | `*-border-hover` | `#55605A` |
| `borderSubtle` | `--cos-color-border-subtle` | `*-border-subtle` | `#EEF0EC` |
| `primary` | `--cos-color-primary` | `*-primary` | `#121A16` |
| `primaryHover` | `--cos-color-primary-hover` | `*-primary-hover` | `#2A3530` |
| `disabledBg` | `--cos-color-disabled-bg` | `*-disabled-bg` | `#E4E6E1` |
| `disabledText` | `--cos-color-disabled-text` | `*-disabled-text` | `#55605A` |
| `primaryText` | `--cos-color-primary-text` | `*-primary-text` | `#FFFFFF` |
| `accent` | `--cos-color-accent` | `*-accent` | `#3F6212` |
| `accentHover` | `--cos-color-accent-hover` | `*-accent-hover` | `#2F4A0D` |
| `accentSoft` | `--cos-color-accent-soft` | `*-accent-soft` | `#EEF6DC` |
| `accentBright` | `--cos-color-accent-bright` | `*-accent-bright` | `#C8F04A` |
| `success` | `--cos-color-success` | `*-success` | `#3F6212` |
| `successSoft` | `--cos-color-success-soft` | `*-success-soft` | `#EEF6DC` |
| `successBorder` | `--cos-color-success-border` | `*-success-border` | `#BFDCCB` |
| `warning` | `--cos-color-warning` | `*-warning` | `#B45309` |
| `warningSoft` | `--cos-color-warning-soft` | `*-warning-soft` | `#FEF3E2` |
| `warningBorder` | `--cos-color-warning-border` | `*-warning-border` | `#F5D9A8` |
| `danger` | `--cos-color-danger` | `*-danger` | `#B91C1C` |
| `dangerHover` | `--cos-color-danger-hover` | `*-danger-hover` | `#991B1B` |
| `dangerSoft` | `--cos-color-danger-soft` | `*-danger-soft` | `#FDECEC` |
| `dangerBorder` | `--cos-color-danger-border` | `*-danger-border` | `#F3C4C4` |
| `info` | `--cos-color-info` | `*-info` | `#1D4ED8` |
| `infoSoft` | `--cos-color-info-soft` | `*-info-soft` | `#E8EFFD` |
| `infoBorder` | `--cos-color-info-border` | `*-info-border` | `#C7D6F8` |
| `neutral` | `--cos-color-neutral` | `*-neutral` | `#55605A` |
| `neutralSoft` | `--cos-color-neutral-soft` | `*-neutral-soft` | `#EEF0EC` |
| `neutralBorder` | `--cos-color-neutral-border` | `*-neutral-border` | `#E4E6E1` |
| `ai` | `--cos-color-ai` | `*-ai` | `#6D28D9` |
| `aiHover` | `--cos-color-ai-hover` | `*-ai-hover` | `#5B21B6` |
| `aiSoft` | `--cos-color-ai-soft` | `*-ai-soft` | `#F2ECFE` |
| `aiSurface` | `--cos-color-ai-surface` | `*-ai-surface` | `#FBF9FF` |
| `aiBorder` | `--cos-color-ai-border` | `*-ai-border` | `#D9C8FB` |
| `toastBg` | `--cos-color-toast-bg` | `*-toast-bg` | `#14201B` |
| `toastText` | `--cos-color-toast-text` | `*-toast-text` | `#FFFFFF` |
| `toastAction` | `--cos-color-toast-action` | `*-toast-action` | `#9FE0C3` |
| `toastMuted` | `--cos-color-toast-muted` | `*-toast-muted` | `#C9D1CC` |
| `toastTrack` | `--cos-color-toast-track` | `*-toast-track` | `#2A3832` |
| `toastError` | `--cos-color-toast-error` | `*-toast-error` | `#FCA5A5` |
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
| `palm50` | `--cos-palette-palm50` | `#F6FAEB` |
| `palm100` | `--cos-palette-palm100` | `#EEF6DC` |
| `palm200` | `--cos-palette-palm200` | `#D6E6B5` |
| `palm300` | `--cos-palette-palm300` | `#B5D27A` |
| `palm400` | `--cos-palette-palm400` | `#C8F04A` |
| `palm600` | `--cos-palette-palm600` | `#4D7A16` |
| `palm700` | `--cos-palette-palm700` | `#3F6212` |
| `palm800` | `--cos-palette-palm800` | `#2F4A0D` |
| `ink900` | `--cos-palette-ink900` | `#121A16` |
| `ink800` | `--cos-palette-ink800` | `#14201B` |
| `ink700` | `--cos-palette-ink700` | `#2A3530` |
| `ink600` | `--cos-palette-ink600` | `#3F4B45` |
| `ink500` | `--cos-palette-ink500` | `#55605A` |
| `ink400` | `--cos-palette-ink400` | `#7A847E` |
| `ink350` | `--cos-palette-ink350` | `#A3ABA6` |
| `ink300` | `--cos-palette-ink300` | `#CBD0C9` |
| `ink200` | `--cos-palette-ink200` | `#E4E6E1` |
| `ink150` | `--cos-palette-ink150` | `#EEF0EC` |
| `ink100` | `--cos-palette-ink100` | `#F6F7F5` |
| `ink50` | `--cos-palette-ink50` | `#FAFBF9` |
| `violet50` | `--cos-palette-violet50` | `#FBF9FF` |
| `violet100` | `--cos-palette-violet100` | `#F2ECFE` |
| `violet200` | `--cos-palette-violet200` | `#D9C8FB` |
| `violet700` | `--cos-palette-violet700` | `#6D28D9` |
| `violet800` | `--cos-palette-violet800` | `#5B21B6` |
| `amber50` | `--cos-palette-amber50` | `#FEF3E2` |
| `amber200` | `--cos-palette-amber200` | `#F5D9A8` |
| `amber700` | `--cos-palette-amber700` | `#B45309` |
| `amber800` | `--cos-palette-amber800` | `#92400E` |
| `red50` | `--cos-palette-red50` | `#FDECEC` |
| `red200` | `--cos-palette-red200` | `#F3C4C4` |
| `red700` | `--cos-palette-red700` | `#B91C1C` |
| `red800` | `--cos-palette-red800` | `#991B1B` |
| `blue50` | `--cos-palette-blue50` | `#E8EFFD` |
| `blue200` | `--cos-palette-blue200` | `#C7D6F8` |
| `blue700` | `--cos-palette-blue700` | `#1D4ED8` |
| `blue800` | `--cos-palette-blue800` | `#1E40AF` |
| `mint300` | `--cos-palette-mint300` | `#9FE0C3` |
| `whatsapp` | `--cos-palette-whatsapp` | `#25D366` |
| `whatsappBg` | `--cos-palette-whatsapp-bg` | `#EFEAE2` |
| `whatsappOut` | `--cos-palette-whatsapp-out` | `#D9FDD3` |

## Type

| Style | Class | Size / line | Weight | Tracking | Family |
| --- | --- | --- | --- | --- | --- |
| `display` | `.cos-text-display` | 32px / 40px | 700 | -0.02em | display |
| `title` | `.cos-text-title` | 24px / 32px | 600 | -0.01em | display |
| `section` | `.cos-text-section` | 20px / 28px | 600 | -0.01em | display |
| `heading` | `.cos-text-heading` | 16px / 24px | 600 | 0 | sans |
| `body` | `.cos-text-body` | 14px / 20px | 400 | 0 | sans |
| `label` | `.cos-text-label` | 13px / 18px | 600 | 0 | sans |
| `small` | `.cos-text-small` | 12px / 16px | 400 | 0 | sans |
| `overline` | `.cos-text-overline` | 12px / 16px | 700 | 0.04em | sans |

Fonts: `--cos-font-sans` = Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; `--cos-font-display` = 'Space Grotesk', Inter, ui-sans-serif, system-ui, sans-serif; `--cos-font-mono` = 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace; `--cos-font-arabic` = 'Noto Sans Arabic', Inter, ui-sans-serif, sans-serif; `--cos-font-urdu` = 'Noto Nastaliq Urdu', 'Noto Sans Arabic', serif.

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
| `control` | `--cos-radius-control` | `8px` |
| `toast` | `--cos-radius-toast` | `10px` |
| `card` | `--cos-radius-card` | `12px` |
| `panel` | `--cos-radius-panel` | `16px` |
| `sheet` | `--cos-radius-sheet` | `20px` |
| `full` | `--cos-radius-full` | `999px` |

## Shadow

Cards have a border and no shadow. `md` is for menus, popovers and dialogs.

| Token | CSS variable | Value |
| --- | --- | --- |
| `none` | `--cos-shadow-none` | `none` |
| `xs` | `--cos-shadow-xs` | `0 1px 2px rgba(20, 32, 27, 0.06)` |
| `sm` | `--cos-shadow-sm` | `0 1px 3px rgba(20, 32, 27, 0.08), 0 1px 2px rgba(20, 32, 27, 0.04)` |
| `md` | `--cos-shadow-md` | `0 12px 32px rgba(20, 32, 27, 0.16)` |
| `lg` | `--cos-shadow-lg` | `0 24px 48px rgba(20, 32, 27, 0.16), 0 4px 12px rgba(20, 32, 27, 0.08)` |
| `segment` | `--cos-shadow-segment` | `0 1px 2px rgba(20, 32, 27, 0.12)` |
| `thumb` | `--cos-shadow-thumb` | `0 1px 2px rgba(20, 32, 27, 0.2)` |
| `pinned` | `--cos-shadow-pinned` | `6px 0 8px -6px rgba(20, 32, 27, 0.18)` |
| `focus` | `--cos-shadow-focus` | `0 0 0 3px rgba(63, 98, 18, 0.28)` |
| `focusDanger` | `--cos-shadow-focus-danger` | `0 0 0 3px rgba(185, 28, 28, 0.22)` |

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
| `durationFast` | `--cos-motion-duration-fast` | `120ms` |
| `duration` | `--cos-motion-duration` | `180ms` |
| `durationSlow` | `--cos-motion-duration-slow` | `240ms` |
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

