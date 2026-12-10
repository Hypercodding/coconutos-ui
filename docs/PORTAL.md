# Client portal

Import from `@coconutos/ui/portal`. These components build the client portal (`/portal/*`) and the public client pages that open from a WhatsApp or email link with no account: pay (`/i/<token>`), quote (`/q/<token>`), sign (`/sign/<token>`) and review (`/r/<token>`).

## Ground rules from the design

1. **Agency brand, not CoconutOS.** The header shows the workspace's initial tile (or `logoSrc`) and name. Client pages show no Coconut OS attribution.
2. **Phone first.** Designed at 390 px. At 768 px and up the portal switches to the desktop header and a 1280 px centred column. Public pages stay a single column (max 560 px).
3. **Phone sizes.** Buttons 48 px (52 px for the hero action), radius 10, 15–16 px text. Inputs 48 px. Tap targets at least 44 px.
4. **Words.** Use the client wording: "Was due 24 Nov 2026", "Being checked", "Part paid · due 5 Dec", "Your decision", "Waiting for you". Sentence case. Buttons are a verb and an object: "Approve this version", "Send me a new link".
5. **Permissions.** Client Admins can approve and pay. Other client users can read and comment. When someone lacks a right, hide the action and show "Ask {Name} (Client Admin) to approve/pay/accept" instead. Components take `canApprove` / `canPay`; the server must enforce it too.
6. **Every error or expired page** has a plain reason and one primary next step (`PortalStatusPage`).

## Layout

| Component | Use |
|---|---|
| `PortalShell` | Logged-in portal. Phone header + bottom tabs on phones, desktop header with nav, search, Ask and account from 768 px. Props: `brand`, `clientName`, `user`, `nav`, `active`, `accountHref`, `onSearch`, `askHref`/`onAsk`, `linkAs`, `hideTabBar`, `phoneHeader`, `actionBar`. |
| `portalNav(href)` | Home · Projects · Invoices · Support with your URLs. |
| `PortalHeader` | Phone header on its own. Public pages pass `end` (Download PDF, اردو, PDF) instead of a user. |
| `PortalTabBar`, `PortalDesktopNav` | The two navs on their own. |
| `PublicPage` | Pay/quote/sign/review pages: `header`, `children`, `footer`, `actionBar`. |
| `PortalPageHeader` | 24 px (phone) / 28 px (desktop) title, `eyebrow`, `aside` (date on desktop), `back`, `description`. |
| `BackLink` | "‹ Projects". |
| `SubPageHeader` | Thread and settings sub-pages: 44 px back button, title, subtitle, `end`. |
| `PortalSection` | 16 px section heading with an amber `count` ("· 3") and a right `action` link. |
| `PortalColumns` | Desktop 2 : 1 columns, stacks on phones. |
| `StickyActionBar` | White bar fixed at the bottom: `layout="row"` ("1 field left" + Next field) or `"column"` (stacked buttons + small note). |
| `.cos-p-action-grid` | CSS class: action cards in a row on desktop, stacked on phones. |

## Building blocks

**Work**: `ActionCard` (whole card is the link; first one `ctaVariant="primary"`), `ProjectSummaryCard` (progress or status, summary, PM contact, `children` for desktop milestone tiles), `PortalProgress`, `ContactRow` (PM + WhatsApp button), `MilestoneList` (phone), `MilestoneTiles` (desktop), `TodoList` + `TodoRow` (`mine` makes the meta amber, `onToggle` makes it tickable), `ChangeRequestCard` (cost and time facts, impact, `canApprove`, decided state), `FactBox`, `UpdatesList`, `TicketCard`, `FilterPills`, `Pill`, `PortalCard`.

**Money**: `InvoiceSummaryCard` (pay page hero), `InvoiceTotals` ("To pay" / "Being checked"), `InvoiceRow` (home card rows), `InvoiceCard` (Invoices page, with `canPay` / `askToPay`), `InvoiceStatusPill` + `invoiceStatusLabel()`, `CardPayButton` (dark card CTA), `BankDetails` + `CopyRow` (Raast ID, IBAN, reference with Copy), `TotalsCard`, `LineItems`, `ProposalOptionCard`.

**Sign and review**: `SignerOrder`, `TapToSign`, `SignaturePad` (Type / Draw / Upload; returns text, a PNG data URL, or the file), `ConsentCheckbox`, `StatusTimeline` ("What happens next"), `ApprovalChips`, `RadioCardGroup` (decline reasons), `Callout` (success / danger with live roles; info / warning / neutral notes), `StatusStrip` (full-width notice under the header).

**Talk**: `CommentCard` (replies indented, own comments get Edit/Delete), `Composer` (`variant="comment"` soft Post, `"message"` dark Send; Ctrl/⌘+Enter sends), `MessageThread` + `MessageBubble` + `ThreadDivider`, `RatingScale`, `AskCard`, `AIAnswerCard`, `PortalStatusPage`.

For bottom sheets on phones (upload proof, accept quote, decline), use `Sheet side="bottom"` from the main entry. For codes use `OtpInput`; for money `MoneyInput`.

## Screen recipes

Each of these exists as a working page in Storybook under **Client portal**.

### Home (`/portal`)
```tsx
<PortalPageHeader title={`Hello, ${firstName}`} aside={formatLongDate(now)} />
<PortalSection title="Needs your action" count={actions.length}>
  <div className="cos-p-action-grid">
    {actions.map((a, i) => <ActionCard key={a.id} {...a} ctaVariant={i === 0 ? 'primary' : 'secondary'} linkAs={Link} />)}
  </div>
</PortalSection>
<PortalColumns
  main={<PortalSection title="Your projects" action={<Link href="/portal/projects">All projects</Link>}>…ProjectSummaryCard…</PortalSection>}
  side={<>
    <PortalSection title="Invoices" action={…}><PortalCard compact><InvoiceTotals items={…} />{rows.map(r => <InvoiceRow … />)}</PortalCard></PortalSection>
    <PortalSection title="Support" action={…}>{tickets.map(t => <TicketCard … />)}</PortalSection>
    <AskCard size="desktop" suggestions={["What do we owe?", "What's waiting for me?"]} onAsk={ask} helper="Answers come only from …" />
  </>}
/>
```
On phones the columns stack in this order, which matches the phone design (actions, projects, invoices, ask).

### Project (`/portal/projects/[id]`)
`BackLink` → title + "Project manager: … · Message" → `PortalProgress showValue` → **Change requests** (`ChangeRequestCard`, count "1 to decide") → **Milestones** (`MilestoneList`) → **To-dos** (`TodoList`) → **Files and designs** (`FileList` + `FileRow`; the file waiting for review gets a primary **Review** action, others a download button).

### Invoices (`/portal/invoices`)
`FilterPills` (All · To pay · Being checked · Paid) → `InvoiceTotals` → list of `InvoiceCard`. For a user without the pay right pass `askToPay={<Button>Ask Dr. Sana to pay</Button>}`. "Download statement (PDF)" is a `brand-outline` button.

### Pay an invoice (`/i/<token>`, public)
`PublicPage` with `PortalHeader end={<a>Download PDF</a>}` → `InvoiceSummaryCard` → "How would you like to pay?" → `CardPayButton` → `BankDetails` (Raast ID, IBAN, Reference, `onProof` opens the bottom sheet) → footer links. States from the design:
- **Part paid**: summary shows what is left; `KeyValueList` breakdown with the payment as `−PKR 40,000` in green.
- **Card failed**: `Callout tone="danger" title="Payment didn't go through"` above the summary; **Try again** (xl), then outline buttons.
- **Proof sent**: `Callout tone="success" title="Payment details received"`; summary pill "Being checked".
- **Disputed**: `StatusStrip tone="warning" lead="On hold while we sort out your question."`; pay options replaced by "Pay anyway" (outline).
- **Already paid**: `PortalStatusPage tone="success"`.

### Quote (`/q/<token>`, public)
Title block (eyebrow "Quote Q-0087 · version 2 · for …", validity in amber) → Overview → Timeline (`LineItems valueStyle="muted"`) → What is included (`LineItems`, amounts **without** the currency code) → Options (`ProposalOptionCard`) → `TotalsCard` (recalculate live; tax = round(subtotal × rate)) → **Accept quote** (xl primary), **Request changes** (outline), **Decline** (quiet). Accept opens a sheet asking full name, job title and an "on behalf of" checkbox; high-value quotes then ask for a 6-digit code (`OtpInput`). Old version: `StatusStrip tone="info"`.

### Sign a contract (`/sign/<token>`, public)
Summary ("In short" `KeyValueList layout="stacked"`, `SignerOrder`) → **Read full contract** / **Start signing** → contract with guided fields (`TapToSign`) and `StickyActionBar layout="row"` → code step (`OtpInput`) → `SignaturePad` + `ConsentCheckbox` + **Sign contract** → confirmation (`Callout tone="success" icon`, `StatusTimeline`). States: decline sheet (`RadioCardGroup` + `danger` button), already signed, voided, declined (`PortalStatusPage`).

### Review a design (`/r/<token>`, public)
Title block → version `Select` → `ApprovalChips` (with rounds chip) → preview → **Comments · n** (`CommentCard` list + `Composer`) → `StickyActionBar` with **Approve this version** (xl) and **Ask for changes** (outline). Without the approve right: a neutral `Callout` and "Ask {Admin} (Client Admin) to approve". Asking for changes beyond the included rounds shows a warning `Callout` ("This would be changes round 3").

### Support (`/portal/support`)
`TicketCard` list + **Raise a request**. Thread: `SubPageHeader` + `MessageThread` of `MessageBubble`s + `ThreadDivider` for system events + `Composer variant="message" onAttach`. Resolved requests ask for a `RatingScale` and offer Reopen.

### Assistant
`AskCard` on home; the answer sheet shows the question as a `ChatBubble side="user"` and the reply in `AIAnswerCard` with `sources` and Yes/No feedback. If it can't answer, offer to raise a request.

### Sign-in and link states
Magic-link sign-in: identifier field (email or WhatsApp number) → **Send me a link** → `OtpInput` step with "Resend in 0:42". Expired / used / wrong-person links: `PortalStatusPage` with `detail` showing where the new link goes (`maskPhone()`: "WhatsApp +92 300 ••• •418") and one primary action.

## RTL

Pass `dir="rtl"` and `lang="ur"` to `CoconutProvider` for Urdu. Back chevrons and the card-pay arrow flip; spacing uses logical properties. The design doesn't draw a full RTL portal, so check new screens in Storybook with the **Direction** toolbar switch.

## Agency colour

The portal leads with the agency's logo. Its colour (`brand.color`, `#RRGGBB`) shows in two places only:

- behind the letter tile when there is no logo (`BrandMark`), with ink or white text, whichever reads better
- the band on `DocumentHeader` (invoices, quotes, contracts, receipts) and the matching band in emails

Buttons, links, selected states, focus rings, status, progress, charts and AI keep Coconut OS colours, so every portal stays readable whatever colour an agency picks. The "Powered by Coconut OS" footer stays grey and ink. A test checks that the colour never reaches a button or link.
