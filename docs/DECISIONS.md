# Design decisions

Where the design boards disagree, leave a gap, or show something that can't work in code, this is what the package does. Change a decision here first, then in code.

## Colour and type
| Topic | Boards | Package |
|---|---|---|
| Primary button | `#121A16`, not lime | `primary` = `#121A16`; palm green is for progress, money in and selection |
| Link colour | mostly browser default | `#3F6212` (palm 700), hover `#2F4A0D` |
| Neutral pill text | `#3F4B45` and `#55605A` both used | `#3F4B45` |
| Error helper text weight | 400 and 600 seen | 600 |
| Disabled button | `#E4E6E1` / `#EEF0EC` fills | `#E4E6E1` fill, `#55605A` text. Buttons disabled for permission or while AI is paused use the bordered grey look and stay focusable (`softDisabled`) |
| OTP digit font | Space Grotesk on sign-in, Inter on quote code | Space Grotesk everywhere |
| Workspace tile | `#121A16` sidebar, `#3F6212` in switcher | `#121A16` |
| Agency brand colour in portal | none drawn | fixed system colours; agencies can set a logo (`logoSrc`). Custom accent colours are not supported in v0.1 |
| Signature script font | `'Segoe Script', 'Brush Script MT', cursive` | same; these exist on Windows and macOS. On Linux/Android it falls back to the system cursive font. Load a script web font and set `.cos-p-sigpad__script { font-family }` if you need it identical everywhere |

## Sizes and layout
| Topic | Boards | Package |
|---|---|---|
| Pill padding | 3×9 and 4×10 | 3×9 `compact`/`dense`, 4×10 default |
| Tooltip width | not set | max 280 px |
| Field focus | 2 px border on phones | 1 px border + 1 px inset shadow so nothing shifts |
| Button focus | not drawn | 2 px palm outline, 2 px offset, keyboard only |
| Overlay shadow / scrim | `0 12px 32px rgba(20,32,27,.16)` / `.4` | same |
| Dialog widths | 480–640 | `sm 480 · md 520 · lg 560 · xl 640` |
| Top bar height | 72 | 72 |
| Team app below 1024 px | not drawn | side menu becomes a drawer from a menu button |
| Portal desktop for Projects, Invoices, Support | not drawn | phone content inside the desktop shell |
| Phone status bar / home strip | 52 / 33 px strips | not drawn by components; use safe-area insets |
| Proposal option selected | no border change drawn | 2 px palm border, like radio cards |
| Coarse pointer | not specified | no automatic 44 px rule on desktop; phone pages use 48 px controls |

## Behaviour
| Topic | Package |
|---|---|
| Toasts | bottom-start, max 3; success 5 s, undo 10 s with countdown, errors stay until closed; pause on hover |
| Policy limit breach (e.g. discount over limit) | amber warning, not a red error: the user can still continue with approval |
| Danger confirmations | `alertdialog`, Cancel focused first |
| Times | 24-hour clock everywhere ("16:12"), as on the boards |
| Full date | portal "Tuesday 1 Dec 2026" (`formatLongDate`); team app "Tuesday, 1 December" is left to the app |
| Layers | sticky 10 · side menu 20 · top bar 30 · menus 40 · drawers 50 · dialogs 60 · toasts 70 · tooltips 80 |

## Not in v0.1
- Pinned comments on designs (boards say "coming in v1.x").
- Charts beyond `Sparkline`, `StackedBar` and `Progress`.
- Notification matrix and colleague cards from portal settings (compose from `Switch`, `Card` and `Avatar` for now).
- Command palette (the top bar search button only calls `onSearch`).
- Dark mode (not designed).
