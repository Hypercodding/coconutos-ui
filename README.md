# @coconutos/ui

The Coconut OS design system as one npm package: design tokens, formatting rules, 93 React components for the team app, and 57 phone-first components for the client portal and the public client pages (pay, quote, sign, review).

Everything here comes from the Coconut OS product design canvas. Values (colours, sizes, wording) are copied from the boards, not invented. Where the boards disagreed or left a gap, the decision is written down in [docs/DECISIONS.md](docs/DECISIONS.md).

| Entry | What it is | Runs on the server? |
|---|---|---|
| `@coconutos/ui` | All components + format helpers + tokens | No (`'use client'`) |
| `@coconutos/ui/portal` | Client portal and public page components | No (`'use client'`) |
| `@coconutos/ui/tokens` | Design tokens as typed JS | Yes |
| `@coconutos/ui/format` | Money, date, due-date, phone and number formatting | Yes |
| `@coconutos/ui/styles.css` | All CSS (tokens + base + components + portal) | – |
| `@coconutos/ui/tokens.css` | Only the `--cos-*` CSS variables | – |
| `@coconutos/ui/tailwind.css` | Tailwind v4 `@theme` mapped to the same variables | – |
| `@coconutos/ui/tokens.json` | Tokens as plain JSON (emails, PDFs, native, Figma) | – |

---

## Install

The package is private. Pick one of these until it is published to a registry:

```bash
# from a packed tarball (what you get from `pnpm pack`)
pnpm add ./coconutos-ui-0.1.0.tgz

# or straight from the GitHub repo once it exists
pnpm add github:Hypercodding/coconutos-ui#v0.1.0
```

When it is published to GitHub Packages (see [docs/RELEASING.md](docs/RELEASING.md)):

```bash
# .npmrc in the app
@coconutos:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

```bash
pnpm add @coconutos/ui
```

Peer dependencies: `react` and `react-dom` 18.3 or 19.

---

## Set up in a Next.js (App Router) app

### 1. Fonts

The design uses **Inter** for text and **Space Grotesk** for headings and numbers. Load them with `next/font` and point the CSS variables at them:

```tsx
// app/layout.tsx
import { Inter, Space_Grotesk } from 'next/font/google';
import '@coconutos/ui/styles.css';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-grotesk' });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

```css
/* app/globals.css */
:root {
  --cos-font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
  --cos-font-display: var(--font-grotesk), var(--font-inter), ui-sans-serif, sans-serif;
}
```

### 2. Provider

`CoconutProvider` adds the `cos-root` scope (fonts, colours, box sizing), text direction, the tooltip timing and the toast stack. Put it once near the top. It is a client component, so wrap it in your own `providers.tsx`:

```tsx
// app/providers.tsx
'use client';
import { CoconutProvider } from '@coconutos/ui';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CoconutProvider currency="PKR" timeZone="Asia/Karachi">
      {children}
    </CoconutProvider>
  );
}
```

For Urdu or Arabic pages pass `dir="rtl"` and `lang="ur"` / `lang="ar"`. All layout uses logical properties (`inline-start/end`), so it flips by itself.

### 3. Use it

```tsx
import { Button, Field, Input, MoneyInput, useToast } from '@coconutos/ui';
import { formatMoney } from '@coconutos/ui/format'; // server-safe

<Field label="Amount" hint="Includes 16% sales tax.">
  <MoneyInput currency="PKR" value={amount} onValueChange={setAmount} />
</Field>
<Button variant="primary" onClick={() => toast.success(`Sent ${formatMoney(amount, 'PKR')}`)}>Send invoice</Button>
```

Server components can import from `@coconutos/ui/format` and `@coconutos/ui/tokens` directly. Anything from `@coconutos/ui` or `@coconutos/ui/portal` is a client component; you can still render it from a server component (Next.js handles the boundary), you just can't pass functions to it from there.

### 4. Router links

Components that render links take `linkAs` so they use your router:

```tsx
import Link from 'next/link';
<Sidebar groups={groups} active="invoices" linkAs={Link} />
<PortalShell linkAs={Link} … />
```

### Tailwind (optional)

You don't need Tailwind. If the app uses Tailwind v4, import the theme and the utilities use the same tokens:

```css
@import 'tailwindcss';
@import '@coconutos/ui/tailwind.css';
```

Then `bg-accent-soft`, `text-text-muted`, `rounded-card`, `shadow-md`, `font-display` and so on match the components. Package CSS lives in `@layer base` and `@layer components`, so Tailwind utilities always win when you add them.

---

## Start the client portal

The portal is phone-first (designed at 390 px) and grows into a 1280 px desktop layout at 768 px. It shows the **agency's** brand (the workspace), never CoconutOS.

```tsx
// app/portal/layout.tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PortalShell, portalNav } from '@coconutos/ui/portal';

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const active = usePathname().split('/')[2] ?? 'home';
  return (
    <PortalShell
      brand={{ name: 'Coconut Studio' }}               // from the workspace
      clientName="Crescent Clinics"                      // from the client
      user={{ name: 'Dr. Sana Mir', initials: 'SM', role: 'Client Admin', isAdmin: true }}
      nav={portalNav((k) => (k === 'home' ? '/portal' : `/portal/${k}`))}
      active={active}
      accountHref="/portal/settings"
      askHref="/portal/ask"
      onSearch={() => openSearch()}
      linkAs={Link}
    >
      {children}
    </PortalShell>
  );
}
```

```tsx
// app/portal/page.tsx: the home screen
import { ActionCard, AskCard, PortalPageHeader, PortalSection, ProjectSummaryCard } from '@coconutos/ui/portal';

<PortalPageHeader title="Hello, Dr. Sana" aside="Tuesday 1 Dec 2026" />
<PortalSection title="Needs your action" count={3}>
  <div className="cos-p-action-grid">
    <ActionCard title="Approve Home page design v2" meta="Website · sent 29 Nov" due="Due 3 Dec" ctaLabel="Review" ctaVariant="primary" href="/r/…" />
  </div>
</PortalSection>
```

Pay, quote, sign and review pages are public (magic link, no account) and use `PublicPage` + `PortalHeader` instead of the shell. Full page recipes for every portal screen are in [docs/PORTAL.md](docs/PORTAL.md), and Storybook has each one as a working page.

---

## Rules the components already follow

- **Money**: currency code first, grouped, no decimals unless there are some: `PKR 240,000`, `AED 12,600.50`. Minus is a real minus sign: `−PKR 40,000`. Use `formatMoney`.
- **Dates**: `15 Dec 2026`; drop the year inside the current year when it reads better (`formatDate(d, { year: 'auto' })`). **Times are 24-hour**: `16:12`.
- **Client wording**: client pages say "Was due 24 Nov 2026", not "Overdue"; "Being checked" for a transfer waiting for confirmation. `invoiceStatusLabel()` has them all.
- **Colour meaning**: green = money in and progress. **Violet only ever means AI wrote it.** Red = something is wrong or overdue. Amber = waiting or needs a decision.
- **Primary button is near-black** (`#121A16`), not green. One primary per area.
- **Sizes**: controls 40 px on desktop, 48 px on phones; table rows 48 px (40 compact); side menu 240 px; content max 1280 px.
- **Permissions**: when someone lacks a right, hide the action and show "Ask {Name} (Client Admin) to approve" instead. Components take `canApprove` / `canPay` for this.
- **Accessibility**: every control has a label; focus is always visible (2 px palm outline); dialogs trap focus; danger confirmations focus Cancel first; toasts and errors are announced; motion respects reduced-motion.

---

## Develop

```bash
pnpm install
pnpm dev            # builds, then opens Storybook on :6006
pnpm test           # vitest + Testing Library + axe
pnpm typecheck
pnpm build          # dist/: JS, .d.ts, CSS, tokens.json
pnpm lint:css       # every var() is defined, every class has a rule
pnpm check          # all of the above, what CI runs
```

Folder map:

```
src/
  tokens/       design tokens (single source of truth for CSS, Tailwind and JSON)
  lib/          format.ts (server-safe), cn.ts
  components/   team app + shared components
  portal/       client portal + public client pages
  styles/       base.css, components/*.css, portal/*.css
scripts/        build-css, add-directives, check-css, clean
stories/        Storybook: foundations, components, app shell, every portal page
tests/          unit, interaction and axe tests
docs/           TOKENS, COMPONENTS, PORTAL, DECISIONS, CONTRIBUTING, RELEASING
```

## Docs

The docs website lives in [`site/`](site/README.md): `pnpm --dir site dev` opens it on port 3100 with live examples of every component.


- [docs/TOKENS.md](docs/TOKENS.md): every colour, size, radius, shadow, type style and how to use them
- [docs/COMPONENTS.md](docs/COMPONENTS.md): every component, its props and when to use it
- [docs/PORTAL.md](docs/PORTAL.md): portal layout, every screen as a recipe, permissions, states
- [docs/DECISIONS.md](docs/DECISIONS.md): where the design was unclear and what this package does
- [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md): how to add or change a component
- [docs/RELEASING.md](docs/RELEASING.md): versioning, changesets, publishing

License: UNLICENSED, private to CoconutOS.
