# Components

Everything below is exported from `@coconutos/ui`. Every component forwards `className` and native attributes. Storybook (`pnpm dev`) shows each one live.

Conventions used by all components:

- **Controlled or not**: inputs take `value` + `onValueChange` (or `onChange`), or `defaultValue` for uncontrolled use.
- **`status`**: `'default' | 'error' | 'warning' | 'success'`. Inside a `<Field>` it comes from the field automatically.
- **`tone`**: `'neutral' | 'success' | 'warning' | 'danger' | 'info'` (+ `'ai'` where AI content is shown).
- **Router links**: components that render links take `linkAs` (pass Next.js `Link`).
- **Sizes**: `md` is 40 px (desktop); `lg` is 48 px (phones and touch).

---

## Setup

### `CoconutProvider`
Wrap the app once. Adds the `.cos-root` scope, direction, tooltip timing and the toast stack.

| Prop | Default | |
|---|---|---|
| `dir` | `'ltr'` | `'rtl'` for Urdu/Arabic |
| `lang` | `'en'` | `'ur'`, `'ar'` switch to the right font and line height |
| `currency` | `'PKR'` | read with `useCoconut().currency` |
| `timeZone` | browser | read with `useCoconut().timeZone`, pass to `formatDate` |
| `tooltipDelay` | `400` | ms |

---

## Actions

### `Button`
| Prop | Values |
|---|---|
| `variant` | `primary` (near-black, one per area) · `secondary` (default, white with border) · `ghost` · `quiet` · `danger` · `danger-outline` · `danger-ghost` · `brand-outline` (green outline: "Record payment", "I've paid: upload proof") · `soft` (green tint: "Post") · `dashed` ("Add line", "Attach a file") · `ai` (violet tint) · `ai-solid` |
| `size` | `xs` 30 · `sm` 32 · `md` 40 · `lg` 48 (radius 10) · `xl` 52 (phone hero) |
| `leadingIcon`, `trailingIcon` | lucide icon element |
| `loading` | shows a spinner, blocks clicks, sets `aria-busy` |
| `softDisabled` | looks disabled but stays focusable (use with a Tooltip saying why) |
| `pressed` | toggle state, sets `aria-pressed` |
| `fullWidth`, `asChild` | `asChild` renders the child (e.g. a `Link`) with button styles |

### `IconButton`
`aria-label` is required. `shape`: `outline` (40 px bordered, top bar) · `ghost` · `info`.

---

## Form

### `Field`
Wraps one control and wires up the label, hint and message.

```tsx
<Field label="Client email" hint="Invoices go here." error={errors.email} required>
  <Input type="email" />
</Field>
```

`label`, `hint`, `error`, `warning`, `success`, `counter` ("120 / 500"), `optional` (adds "optional"), `hideLabel`, `disabled`, `readOnly`, `required`. The message replaces the hint; errors are announced (`role="alert"`). `useField()` reads the context inside custom controls; `useFieldControlProps()` merges it into your props.

### Text inputs
- **`Input`**: `size` `sm | md | lg`, `leadingIcon`, `prefix` / `suffix` (grey add-on boxes like "%"), `trailing` (anything inside the right edge), `status`.
- **`PasswordInput`**: show/hide button.
- **`SearchInput`**: clear ×, Esc clears, `onSearch` runs after `debounce` ms once `minChars` (2) are typed, `resultText` is announced ("4 results").
- **`Textarea`**: `autoGrow`, `maxRows`.
- **`MoneyInput`**: currency add-on with flag, digits grouped as you type, right-aligned. `value` is a number or `null`. `decimals` 0 or 2. `onCurrencyClick` turns the add-on into a button for a currency picker.
- **`PhoneInput`**: country code button (`country`, `onCountryClick`), `onWhatsApp` shows the "On WhatsApp" badge. `COUNTRIES` is exported.
- **`OtpInput`**: 6 cells, paste fills all, Backspace goes back, `autocomplete="one-time-code"`, `onComplete(code)`.

### Choices
- **`Checkbox`**: `label`, `description`, `invalid`, `size`. `checked` can be `'indeterminate'`.
- **`RadioGroup`**: `label`, `options: { value, label, description?, disabled? }[]`.
- **`Switch`**: `label`, `description`. Use for settings that apply at once.
- **`SegmentedControl`**: 2–4 options, one always selected (Week / Month / Quarter).

### `Select`
Radix select. `options` are `{ value, label, textValue?, description?, disabled?, leading?, meta?, metaTone? }` or groups `{ label, options }`. `locked` shows a lock (plan or permission), `readOnly`, `footer` (e.g. "Manage tax rates").

### `Combobox`
Searchable list. `multiple` shows chips in the trigger. Search appears automatically above 8 options (`searchable` to force). `onCreate(text)` adds a "Create “text”" row. Keyboard: ↑ ↓ Enter, Backspace removes the last chip.

### Dates
- **`DatePicker`**: type "15/12", "15 dec" or pick; quick picks (Today, Tomorrow, In 7 days, In 14 days, End of month). `min`, `max`.
- **`DateRangePicker`**: two months, presets (This month, Last month, This quarter…), Cancel / Apply.
- **`Calendar`**: the grid on its own. Weeks start Monday. Arrow keys, PageUp/PageDown.
- **`parseDate(text, now)`** is exported.

### Files
- **`FileDropzone`**: drag and drop or browse. `onFiles(files)`, `accept`, `multiple`, `height`.
- **`FileRow`**: `name`, `size` (bytes), `kind` ("PDF", "FIG", "ZIP"), `state` `uploading | checking | done | error`, `progress`, `error`, `action`, `href` (download).
- **`FileList`**: list wrapper (`bare` for no border).

---

## Feedback

- **`Alert`**: inline message in a page or dialog. `tone`, `title`, `action`. Danger uses `role="alert"`.
- **`Banner`**: full-width strip at the top of the workspace (trial, disconnected WhatsApp, staff access). `tone` `neutral | info | warning | danger | staff`, `label`, `actions` (`BannerAction`), `onDismiss`.
- **`useToast()`**: `success(msg)` 5 s · `info(msg)` · `undo(msg, onUndo)` 10 s with countdown · `error(msg, { onRetry, detail })` stays until closed · `progress(msg)` returns an id · `dismiss(id)` · `clear()`. Bottom-start, max 3, pauses on hover.
- **`Tooltip`**: `content`, `shortcut` (shows a `Kbd`), `side`. Max 280 px. Never put the only copy of important text in a tooltip.
- **`Progress`**: `value`, `label`, `valueText`, turns amber at `warnAt` (75) and red past 100.
- **`StackedBar`**: segments with legend (aging buckets, budget split).
- **`Skeleton`**: `shape` `text | pill | box | circle | card`. **`LoadingRegion`** wraps a region with `aria-busy`.
- **`Spinner`**: only where a skeleton doesn't fit (inside buttons and toasts it's automatic).
- **`EmptyState`**: `icon`, `iconTone`, `title`, text, `actions`, `size` `inline | page`, `footnote`. **`IconBadge`** is the round icon on its own.

---

## Overlays

- **`Dialog`**: `title`, `description`, `footer`, `footerAlign` `end | between | stack`, `size` `sm 480 | md 520 | lg 560 | xl 640`, `showClose`, `dismissible={false}` (no Esc / outside click, becomes `alertdialog`), `initialFocusRef`, `trigger`.
- **`ConfirmDialog`**: `confirmLabel`, `tone="danger"` (focuses Cancel first), async `onConfirm` shows loading and closes when it resolves. Always an `alertdialog`.
- **`TypeToConfirmDialog`**: the confirm button unlocks after typing `word` (DELETE). For deleting a workspace or client.
- **`Sheet`**: side drawer (`side="end"`, 480 px) or phone bottom sheet (`side="bottom"` with grabber).
- **`Menu`**: `trigger`, `align`, `width` (260). Items: `MenuItem` (`icon`, `description`, `shortcut`, `tone="danger"`), `MenuCheckboxItem`, `MenuRadioGroup` + `MenuRadioItem`, `MenuLabel`, `MenuSeparator`, `MenuGroup`, `SubMenu`.
- **`Popover`**: `trigger`, `width`, `padding`. `PopoverClose`, `PopoverAnchor`.

---

## Display

- **`Badge`**: status pill. `tone`, `size` `dense | default`, `dot`, `icon`. Words from the design: Paid, Part paid, Due, Overdue 7 days, Draft, Sent, Disputed.
- **`Chip`**: filter chip ("Status: Overdue ×") or tag. `onRemove`.
- **`StatusDot`**: small dot with a colour.
- **`Avatar`**: `name` (initials made for you), `size` 24/28/32/40/48, `kind` `person | company`, `tone`, `online`, `src`. **`AvatarStack`** (max 3, "+2"), **`UnassignedAvatar`**.
- **`Flag`**: round flag from a country (`PK`) or currency (`PKR`) code. Unknown codes show the code on grey.
- **`Card`**: `variant` `card | panel | flush`, `selected`. **`CardHeader`**: `title`, `count`, `countTone`, `action`. **`CardList`**/**`CardListItem`**.
- **`KeyValueList`**: label/value rows (`layout` `row | stacked`), optional total row and tones. **`FactTile`**: one label + value in a grey box.
- **`KpiTile`**: dashboard number. `label`, `value`, `delta` + `up` + `good` (colour follows good/bad, not up/down), `note`, `pill`, `tone`, `spark` (sparkline data), `progress`, `segments`, `variant` `full (172 px) | compact (104 px)`. `href` makes it a link; `filter` + `selected` makes it a filter toggle.
- **`Sparkline`**: the tiny chart on its own.
- **`Tabs`**: `variant` `underline | pill`. `TabsTrigger` takes `count`, `countTone="danger"`, `icon`.

### `DataTable<T>`
```tsx
<DataTable<Invoice>
  label="Invoices"                 // accessible name (required)
  rows={invoices}
  getRowId={(r) => r.id}
  columns={[
    { key: 'id', header: 'Invoice', kind: 'id' },
    { key: 'client', header: 'Client' },
    { key: 'amount', header: 'Amount', kind: 'number', align: 'end', sortable: true, cell: (r) => formatMoney(r.amount, r.currency) },
  ]}
  selectable selected={sel} onSelectedChange={setSel} rowLabel={(r) => r.id}
  sort={sort} onSortChange={setSort}
  rowActions={(r) => <Menu …/>}
  onRowClick={(r) => router.push(`/invoices/${r.id}`)}
  loading={isLoading}
  empty={<EmptyState title="No invoices yet" />}
  toolbar={<TableToolbar>…</TableToolbar>}
  bulkBar={sel.size > 0 && <BulkBar count={sel.size} actions={…} onClear={() => setSel(new Set())} />}
  footer={<Pagination page={page} pageSize={25} total={total} noun="invoices" onPageChange={setPage} />}
/>
```
Column `kind`: `number` (right, tabular), `id` (600 weight), `muted`, `date`. `emptyReason` shows "—" with a tooltip explaining why a cell is empty. `density="compact"` gives 40 px rows. `pinFirstColumn` keeps the first column visible when scrolling sideways. Sorting and paging are yours (server or client); the table only reports changes.

---

## App shell (team app)

```tsx
<AppShell
  defaultCollapsed={cookieSaysCollapsed}
  onCollapsedChange={(c) => saveCookie(c)}
  sidebar={
    <Sidebar
      groups={navForRole(role, (k) => `/${k}`, counts, NAV_ICONS)}
      soon={[{ key: 'invoices', label: 'Invoices' }]}
      active="deals"
      header={<WorkspaceSwitcher name="Coconut Studio" subline="Pro trial · 9 days left" />}
      footer={<SidebarAccount initials="AK" name="Ayesha Khan" detail="Owner" />}
      linkAs={Link}
    />
  }
  topbar={<TopBar onSearch={openPalette} onAskAI={openAI} actions={<NotificationButton unread={4} />} />}
  banner={<Banner tone="warning" label="Reminders paused">WhatsApp is disconnected.</Banner>}
>
  <PageHeader title="Deals" actions={<Button variant="primary">New deal</Button>} />
  …
</AppShell>
```

- **`navForRole(role, href, counts?, icons?)`** builds the menu from the design's role table: what each role sees and the scope note ("own", "view", "team", "assigned", "finance"…). `NAV_STRUCTURE` and `ROLE_ACCESS` are exported if you need them elsewhere (e.g. route guards). The side menu only hides things; **always check permissions on the server too**.
- **Icon rail.** On 1024 px and wider the side menu folds to a 64 px rail with the Collapse button or ⌘\ (Ctrl+\ on Windows). Labels become tooltips and counts become a dot. `defaultCollapsed` and `onCollapsedChange` let you remember the choice per person (a cookie works with server rendering). `useAppShell().collapsed` reads it.
- **Coming soon.** Pass modules that aren't built yet in `soon`; they sit in one closed group at the bottom of the menu, never mixed with working links.
- **Section menus.** For a section like Settings, render a second `Sidebar` with `collapsible={false}` and its own `label`, a back link in `header` and a filter in `top`. The body scrolls on its own; header and footer stay put.
- **`SidebarAccount`** is the account button for the menu's footer. Wrap it in a `<Menu>`.
- Below 1024 px the side menu becomes a drawer, opened from the top bar. `useAppShell()` opens/closes it from anywhere.
- A "Skip to content" link is built in.

---

## AI

Violet means AI made it. Never use violet for anything else.

- **`AILabel`** ("Created with AI"), **`AIEyebrow`**.
- **`AIDraftCard`**: a draft the user checks before it goes out. `state` `generating | ready | edited | failed`, `draft`, `onDraftChange`, `primaryLabel`, `refinements` + `onRefine` (Shorter, More formal, In Urdu), `onRetry`, `onWriteMyself`.
- **`AISuggestion`**: a one-line suggestion with actions.
- **`SourceChip`** / **`SourceList`**: where an answer came from.
- **`ChatBubble`**: `side` `user | ai`.

---

## Formatting (`@coconutos/ui/format`, server-safe)

| Function | Example |
|---|---|
| `formatMoney(240000, 'PKR')` | `PKR 240,000` |
| `formatMoney(-40000, 'PKR')` | `−PKR 40,000` |
| `formatMoney(180000, 'PKR', { signed: true })` | `+PKR 180,000` |
| `formatMoney(2310000, 'PKR', { compact: true })` | `PKR 2.3M` |
| `formatMinor(24000000, 'PKR')` | from paisa/cents: `PKR 240,000` |
| `formatDate(d)` / `{ year: false }` / `{ year: 'auto' }` | `15 Dec 2026` / `15 Dec` / year only when not this year |
| `formatTime(d)` / `{ hour12: true }` | `16:12` / `4:12 pm` |
| `formatDateTime(d)` | `30 Nov 2026, 16:12` |
| `formatLongDate(d)` | `Tuesday 1 Dec 2026` |
| `formatRelative(d)` | `just now`, `25 min ago`, `2 h ago`, `yesterday`, `3 days ago`, then the date |
| `formatDue(d)` + `dueTone(d)` | `Due in 3 days` (warning), `Overdue 7 days` (danger) |
| `formatDocNumber('INV', 142)` | `INV-0142` |
| `formatPhone('+923001234567')` / `maskPhone(…)` | `+92 300 1234567` / `+92 300 ••• •567` |
| `formatFileSize`, `formatPercent`, `formatNumber`, `initials`, `metaLine` | `412 KB`, `12.5%`, `1,234`, `AK`, `INV-0142 · Al Noor Dental` |

All date functions take `timeZone` (e.g. `'Asia/Karachi'`) so server and browser print the same thing.
