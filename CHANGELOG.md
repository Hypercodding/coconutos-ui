# @coconutos/ui

## 0.2.0

Shell v2, from the "Shell v2" page of the design canvas.

- Side menu folds to a 64 px icon rail (Collapse button or ⌘\\), with tooltips, count dots and `defaultCollapsed` / `onCollapsedChange` to remember the choice.
- Unbuilt modules go in a closed "Coming soon" group (`soon` prop).
- `SidebarAccount`: the account button now lives at the bottom of the side menu.
- `NAV_ICONS` for the team app's menu keys.
- Section menus: `collapsible={false}`, `label` and a `top` slot for a second menu such as Settings.
- Top bar is 56 px (was 72), page titles are 24 px, the side menu is 248 px (was 240). The side menu's header lines up with the top bar.

## 0.1.0

First version, built from the CoconutOS product design canvas.

- Design tokens (colour, type, spacing, radius, shadow, sizes, motion, layers, breakpoints) as TypeScript, CSS variables, a Tailwind v4 theme and JSON.
- Server-safe formatting: money with the currency code first, dates, 24-hour times, relative and due dates, document numbers, phones.
- Team app components: buttons, form fields and inputs (money, phone, code, dates, files), choices, select and combobox, tabs, badges, avatars, flags, progress, skeletons, alerts and banners, toasts, tooltips, dialogs, drawers, menus, popovers, data table with selection, sorting, bulk bar and pagination, cards, KPI tiles, empty states, AI drafts and sources.
- App shell: side menu built from the role table, workspace switcher, top bar, page header, mobile drawer.
- Client portal (`@coconutos/ui/portal`): phone and desktop shell, home, project, invoices, pay page, quote, signing, design review, support thread, assistant card and status pages.
- Storybook with every component and full portal pages; unit, interaction and accessibility tests.
