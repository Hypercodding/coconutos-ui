export type Group = 'Actions' | 'Form' | 'Feedback' | 'Overlays' | 'Display' | 'Data' | 'AI' | 'Layout' | 'Portal';

export interface Entry {
  slug: string;
  name: string;
  group: Group;
  /** Import path shown in the docs. */
  from: '@coconutos/ui' | '@coconutos/ui/portal';
  summary: string;
  /** When to use / rules from the design. */
  guidance?: string[];
  /** Props interfaces to document (keys in generated/props.json). */
  props: string[];
  /** Exported names, for the import line. */
  exports: string[];
  /** Render the demo in an iframe at this width (full-page layouts). */
  frame?: { path: string; width: number; height: number };
}

export const GROUPS: Group[] = ['Actions', 'Form', 'Feedback', 'Overlays', 'Display', 'Data', 'AI', 'Layout', 'Portal'];

export const registry: Entry[] = [
  // Actions
  { slug: 'button', name: 'Button', group: 'Actions', from: '@coconutos/ui', exports: ['Button', 'IconButton'], props: ['ButtonProps', 'IconButtonProps'],
    summary: 'Twelve variants and five sizes. The primary button is near-black, one per area.',
    guidance: ['One primary per area; put it last in a button row.', 'Labels are a verb and an object: "Send invoice", not "Submit".', 'Use `softDisabled` with a tooltip when an action is blocked by a permission, so people can still focus it and learn why.', 'Phones and the client portal use `lg` (48 px) or `xl` (52 px).'] },

  // Form
  { slug: 'field', name: 'Field', group: 'Form', from: '@coconutos/ui', exports: ['Field'], props: ['FieldProps'],
    summary: 'Label, hint and message around one control. Wires up ids, aria-describedby and aria-invalid for you.',
    guidance: ['The message replaces the hint: error, then warning, then success.', 'Errors are announced to screen readers.', 'A policy limit (e.g. discount above what you may give) is a warning, not an error.'] },
  { slug: 'input', name: 'Input', group: 'Form', from: '@coconutos/ui', exports: ['Input', 'PasswordInput', 'SearchInput', 'Textarea'], props: ['InputProps', 'SearchInputProps', 'TextareaProps'],
    summary: 'Text input with add-ons, plus password, search (debounced, Esc clears) and an auto-growing textarea.' },
  { slug: 'money-input', name: 'MoneyInput', group: 'Form', from: '@coconutos/ui', exports: ['MoneyInput'], props: ['MoneyInputProps'],
    summary: 'Currency add-on with a flag, digits grouped as you type, value is a number.' },
  { slug: 'phone-input', name: 'PhoneInput', group: 'Form', from: '@coconutos/ui', exports: ['PhoneInput'], props: ['PhoneInputProps'],
    summary: 'Country code button and an "On WhatsApp" badge.' },
  { slug: 'otp-input', name: 'OtpInput', group: 'Form', from: '@coconutos/ui', exports: ['OtpInput'], props: ['OtpInputProps'],
    summary: 'Six-digit code. Paste fills every cell, Backspace goes back, works with SMS autofill.' },
  { slug: 'select', name: 'Select', group: 'Form', from: '@coconutos/ui', exports: ['Select'], props: ['SelectProps'],
    summary: 'Pick one from a short list. Groups, descriptions, meta text and a footer link.' },
  { slug: 'combobox', name: 'Combobox', group: 'Form', from: '@coconutos/ui', exports: ['Combobox'], props: ['ComboboxProps'],
    summary: 'Searchable single or multiple choice with chips, and "Create …" for new entries.' },
  { slug: 'date-picker', name: 'DatePicker', group: 'Form', from: '@coconutos/ui', exports: ['DatePicker', 'DateRangePicker', 'Calendar'], props: ['DatePickerProps', 'DateRangePickerProps'],
    summary: 'Type "15/12" or "15 dec", or pick. Quick picks, ranges with presets, weeks start on Monday.' },
  { slug: 'choices', name: 'Checkbox, Radio, Switch', group: 'Form', from: '@coconutos/ui', exports: ['Checkbox', 'RadioGroup', 'Switch', 'SegmentedControl'], props: ['CheckboxProps', 'RadioGroupProps', 'SwitchProps', 'SegmentedControlProps'],
    summary: 'Choice controls with labels and descriptions. Switches are for settings that apply at once.' },
  { slug: 'file-upload', name: 'File upload', group: 'Form', from: '@coconutos/ui', exports: ['FileDropzone', 'FileRow', 'FileList'], props: ['FileDropzoneProps', 'FileRowProps'],
    summary: 'Drop zone and file rows with upload progress, checking and error states.' },

  // Feedback
  { slug: 'alert', name: 'Alert and Banner', group: 'Feedback', from: '@coconutos/ui', exports: ['Alert', 'Banner', 'BannerAction'], props: ['AlertProps', 'BannerProps'],
    summary: 'Inline messages, and full-width workspace banners (trial, disconnected WhatsApp, staff access).' },
  { slug: 'toast', name: 'Toast', group: 'Feedback', from: '@coconutos/ui', exports: ['useToast'], props: [],
    summary: 'Bottom-start, at most three. Success 5 s, undo 10 s with a countdown, errors stay until closed.' },
  { slug: 'tooltip', name: 'Tooltip', group: 'Feedback', from: '@coconutos/ui', exports: ['Tooltip', 'Kbd'], props: ['TooltipProps'],
    summary: 'Short help on hover and focus, with an optional keyboard shortcut. Max 280 px.' },
  { slug: 'progress', name: 'Progress', group: 'Feedback', from: '@coconutos/ui', exports: ['Progress', 'StackedBar'], props: ['ProgressProps', 'StackedBarProps'],
    summary: 'Turns amber from 75% and red above 100%. Stacked bars for splits like invoice aging.' },
  { slug: 'skeleton', name: 'Skeleton', group: 'Feedback', from: '@coconutos/ui', exports: ['Skeleton', 'Spinner'], props: ['SkeletonProps', 'SpinnerProps'],
    summary: 'Loading placeholders in the shape of what is coming.' },
  { slug: 'empty-state', name: 'Empty state', group: 'Feedback', from: '@coconutos/ui', exports: ['EmptyState', 'IconBadge'], props: ['EmptyStateProps'],
    summary: 'What goes here, why it is empty, and one next step.' },

  // Overlays
  { slug: 'dialog', name: 'Dialog', group: 'Overlays', from: '@coconutos/ui', exports: ['Dialog', 'ConfirmDialog', 'TypeToConfirmDialog'], props: ['DialogProps', 'ConfirmDialogProps', 'TypeToConfirmDialogProps'],
    summary: 'Focus-trapped dialogs. Danger confirmations focus Cancel first; async confirms show loading.' },
  { slug: 'sheet', name: 'Sheet', group: 'Overlays', from: '@coconutos/ui', exports: ['Sheet'], props: ['SheetProps'],
    summary: '480 px side drawer, or a bottom sheet with a grabber on phones.' },
  { slug: 'menu', name: 'Menu', group: 'Overlays', from: '@coconutos/ui', exports: ['Menu', 'MenuItem', 'MenuSeparator', 'MenuLabel', 'MenuCheckboxItem', 'SubMenu'], props: ['MenuProps', 'MenuItemProps'],
    summary: 'Action menus with icons, descriptions, shortcuts, checkboxes and sub-menus.' },
  { slug: 'popover', name: 'Popover', group: 'Overlays', from: '@coconutos/ui', exports: ['Popover', 'PopoverClose'], props: ['PopoverProps'],
    summary: 'Small floating panel for filters and quick forms.' },

  // Display
  { slug: 'badge', name: 'Badge and Chip', group: 'Display', from: '@coconutos/ui', exports: ['Badge', 'Chip', 'StatusDot'], props: ['BadgeProps', 'ChipProps'],
    summary: 'Status pills with words, never colour alone. Removable filter chips.' },
  { slug: 'avatar', name: 'Avatar', group: 'Display', from: '@coconutos/ui', exports: ['Avatar', 'AvatarStack', 'UnassignedAvatar'], props: ['AvatarProps', 'AvatarStackProps'],
    summary: 'Initials for people and companies, online dot, stacks with "+n".' },
  { slug: 'flag', name: 'Flag', group: 'Display', from: '@coconutos/ui', exports: ['Flag'], props: ['FlagProps'],
    summary: 'Round flags from a country or a currency code.' },
  { slug: 'card', name: 'Card', group: 'Display', from: '@coconutos/ui', exports: ['Card', 'CardHeader', 'KeyValueList', 'FactTile'], props: ['CardProps', 'CardHeaderProps', 'KeyValueListProps'],
    summary: 'Cards, headers with counts, and label/value lists with a total row.' },
  { slug: 'kpi-tile', name: 'KpiTile', group: 'Display', from: '@coconutos/ui', exports: ['KpiTile'], props: ['KpiTileProps'],
    summary: 'Dashboard numbers with deltas (coloured by good or bad, not up or down), sparklines and progress.' },
  { slug: 'tabs', name: 'Tabs', group: 'Display', from: '@coconutos/ui', exports: ['Tabs', 'TabsList', 'TabsTrigger', 'TabsContent'], props: ['TabsProps', 'TabsTriggerProps'],
    summary: 'Underline or pill tabs with counts.' },

  // Data
  { slug: 'data-table', name: 'DataTable', group: 'Data', from: '@coconutos/ui', exports: ['DataTable', 'TableToolbar', 'BulkBar', 'Pagination'], props: ['DataTableProps', 'BulkBarProps', 'PaginationProps'],
    summary: 'Typed table with selection, sorting, row actions, loading rows, empty state, bulk bar and pagination.',
    guidance: ['Numbers are right-aligned and tabular.', 'Rows are 48 px, 40 px with `density="compact"`.', 'Sorting and paging are yours (server or client); the table reports changes.'] },

  // AI
  { slug: 'ai', name: 'AI', group: 'AI', from: '@coconutos/ui', exports: ['AIDraftCard', 'AILabel', 'SourceChip', 'SourceList', 'ChatBubble'], props: ['AIDraftCardProps', 'SourceChipProps'],
    summary: 'Drafts people check before sending, sources, and chat bubbles. Violet always means AI wrote it.' },

  // Layout
  { slug: 'app-shell', name: 'App shell', group: 'Layout', from: '@coconutos/ui', exports: ['AppShell', 'Sidebar', 'TopBar', 'PageHeader', 'navForRole'], props: ['AppShellProps', 'SidebarProps', 'TopBarProps', 'PageHeaderProps'],
    summary: 'Team app layout: role-based side menu, 72 px top bar, page header. Becomes a drawer below 1024 px.',
    frame: { path: '/examples/app-shell', width: 1280, height: 720 } },

  // Portal
  { slug: 'portal-shell', name: 'PortalShell', group: 'Portal', from: '@coconutos/ui/portal', exports: ['PortalShell', 'portalNav', 'PortalPageHeader', 'PortalSection'], props: ['PortalShellProps', 'PortalPageHeaderProps', 'PortalSectionProps'],
    summary: "The client portal frame in the agency's brand: phone header and tabs, desktop header from 768 px.",
    frame: { path: '/examples/portal-shell', width: 390, height: 780 } },
  { slug: 'action-card', name: 'ActionCard', group: 'Portal', from: '@coconutos/ui/portal', exports: ['ActionCard'], props: ['ActionCardProps'],
    summary: '"Needs your action" cards. The whole card is the link.' },
  { slug: 'project-card', name: 'Project cards', group: 'Portal', from: '@coconutos/ui/portal', exports: ['ProjectSummaryCard', 'MilestoneList', 'TodoList', 'TodoRow', 'ContactRow'], props: ['ProjectSummaryCardProps', 'TodoRowProps', 'ContactRowProps'],
    summary: 'Project progress, the project manager with WhatsApp, milestones and to-dos.' },
  { slug: 'change-request', name: 'ChangeRequestCard', group: 'Portal', from: '@coconutos/ui/portal', exports: ['ChangeRequestCard'], props: ['ChangeRequestCardProps'],
    summary: 'Extra cost and time, impact, and Approve / Decline only for people with the approve right.' },
  { slug: 'invoices', name: 'Invoices and pay', group: 'Portal', from: '@coconutos/ui/portal', exports: ['InvoiceSummaryCard', 'InvoiceCard', 'CardPayButton', 'BankDetails', 'CopyRow'], props: ['InvoiceSummaryCardProps', 'InvoiceCardProps', 'BankDetailsProps'],
    summary: 'Pay page hero, invoice cards with client wording, card payment and bank details with copy buttons.',
    frame: { path: '/examples/invoices', width: 390, height: 860 } },
  { slug: 'quote', name: 'Quote', group: 'Portal', from: '@coconutos/ui/portal', exports: ['ProposalOptionCard', 'TotalsCard', 'LineItems'], props: ['ProposalOptionCardProps', 'TotalsCardProps'],
    summary: 'Optional add-ons with live totals.' },
  { slug: 'signing', name: 'Signing', group: 'Portal', from: '@coconutos/ui/portal', exports: ['SignaturePad', 'TapToSign', 'SignerOrder', 'StatusTimeline', 'ConsentCheckbox'], props: ['SignaturePadProps', 'TapToSignProps'],
    summary: 'Type, draw or upload a signature; who signs in order; what happens next.' },
  { slug: 'review', name: 'Review and comments', group: 'Portal', from: '@coconutos/ui/portal', exports: ['ApprovalChips', 'CommentCard', 'Composer', 'StickyActionBar'], props: ['CommentCardProps', 'ComposerProps', 'StickyActionBarProps'],
    summary: 'Approval chips, comment threads with replies and a composer.' },
  { slug: 'messages', name: 'Messages and rating', group: 'Portal', from: '@coconutos/ui/portal', exports: ['MessageThread', 'MessageBubble', 'ThreadDivider', 'RatingScale'], props: ['MessageBubbleProps'],
    summary: 'Support threads and rating a resolved request.' },
  { slug: 'ask', name: 'AskCard', group: 'Portal', from: '@coconutos/ui/portal', exports: ['AskCard', 'AIAnswerCard'], props: ['AskCardProps', 'AIAnswerCardProps'],
    summary: 'Ask the assistant about your own projects, with sources and feedback.' },
  { slug: 'callout', name: 'Callouts and states', group: 'Portal', from: '@coconutos/ui/portal', exports: ['Callout', 'StatusStrip', 'PortalStatusPage'], props: ['CalloutProps', 'StatusStripProps', 'PortalStatusPageProps'],
    summary: 'Success and error callouts, notes, full-width strips, and expired-link pages with one next step.' },
];

export const bySlug = (slug: string) => registry.find((e) => e.slug === slug);
