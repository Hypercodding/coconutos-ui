import Link from 'next/link';
import { CodeBlock } from '@/components/CodeBlock';

export const metadata = { title: 'Get started' };

export default function GetStarted() {
  return (
    <article className="prose">
      <p className="eyebrow">Get started</p>
      <h1>Set up Coconut UI in a Next.js app</h1>
      <p className="lead">
        One package with the Coconut OS tokens, formatting rules and React components for the team app and the client portal.
        Values come from the product design boards; where the boards disagreed, the choice is written down in{' '}
        <Link href="/docs/guides/decisions">Design decisions</Link>.
      </p>

      <h2>What is in the package</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Import</th><th>What it is</th><th>Server components</th></tr></thead>
          <tbody>
            <tr><td><code>@coconutos/ui</code></td><td>All components, format helpers and tokens</td><td>Client only</td></tr>
            <tr><td><code>@coconutos/ui/portal</code></td><td>Client portal and public page components</td><td>Client only</td></tr>
            <tr><td><code>@coconutos/ui/tokens</code></td><td>Design tokens as typed JS</td><td>Yes</td></tr>
            <tr><td><code>@coconutos/ui/format</code></td><td>Money, date, due-date, phone and number formatting</td><td>Yes</td></tr>
            <tr><td><code>@coconutos/ui/styles.css</code></td><td>All CSS: tokens, base, components, portal</td><td>–</td></tr>
            <tr><td><code>@coconutos/ui/tokens.css</code></td><td>Only the <code>--cos-*</code> variables</td><td>–</td></tr>
            <tr><td><code>@coconutos/ui/tailwind.css</code></td><td>Tailwind v4 theme on the same variables</td><td>–</td></tr>
            <tr><td><code>@coconutos/ui/tokens.json</code></td><td>Tokens as JSON for emails, PDFs, native, Figma</td><td>–</td></tr>
          </tbody>
        </table>
      </div>

      <h2>1. Install</h2>
      <p>The package is private. Until it is on a registry, install it from a tarball or the Git tag:</p>
      <CodeBlock lang="bash" code={`pnpm add ./coconutos-ui-0.1.0.tgz\n# or\npnpm add github:Hypercodding/coconutos-ui#v0.1.0`} />
      <p>From GitHub Packages, add an <code>.npmrc</code> and install as usual:</p>
      <CodeBlock lang="bash" title=".npmrc" code={`@coconutos:registry=https://npm.pkg.github.com\n//npm.pkg.github.com/:_authToken=\${GITHUB_TOKEN}`} />
      <CodeBlock lang="bash" code="pnpm add @coconutos/ui" />
      <p className="muted">Peer dependencies: <code>react</code> and <code>react-dom</code> 18.3 or 19.</p>

      <h2>2. Fonts and CSS</h2>
      <p>Geist for words, Geist Mono for every computed number (money, hours, percentages). Both are free under the SIL Open Font License. Load them with <code>next/font</code>; the tokens fall back to Inter and JetBrains Mono.</p>
      <CodeBlock
        title="app/layout.tsx"
        code={`import { Geist, Geist_Mono } from 'next/font/google';
import '@coconutos/ui/styles.css';
import './globals.css';
import { Providers } from './providers';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={\`\${geist.variable} \${geistMono.variable}\`}>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}`}
      />
      <CodeBlock
        lang="css"
        title="app/globals.css"
        code={`:root {
  --cos-font-sans: var(--font-geist), Inter, ui-sans-serif, system-ui, sans-serif;
  --cos-font-display: var(--font-geist), Inter, ui-sans-serif, sans-serif;
  --cos-font-mono: var(--font-geist-mono), 'JetBrains Mono', ui-monospace, monospace;
}`}
      />

      <h2>3. Provider</h2>
      <p>
        <code>CoconutProvider</code> sets the <code>cos-root</code> scope, text direction, tooltip timing and the toast stack.
        Put it once near the top.
      </p>
      <CodeBlock
        title="app/providers.tsx"
        code={`'use client';
import { CoconutProvider } from '@coconutos/ui';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CoconutProvider currency="PKR" timeZone="Asia/Karachi">
      {children}
    </CoconutProvider>
  );
}`}
      />
      <p>For Urdu or Arabic pages pass <code>dir="rtl"</code> and <code>lang="ur"</code>. Layout uses logical properties, so it flips by itself.</p>

      <h2>4. Use it</h2>
      <CodeBlock
        code={`import { Button, Field, MoneyInput, useToast } from '@coconutos/ui';
import { formatMoney } from '@coconutos/ui/format'; // server-safe

<Field label="Amount" hint="Includes 16% sales tax.">
  <MoneyInput currency="PKR" value={amount} onValueChange={setAmount} />
</Field>
<Button variant="primary" onClick={() => toast.success(\`Sent \${formatMoney(amount, 'PKR')}\`)}>
  Send invoice
</Button>`}
      />
      <p>Components that render links take <code>linkAs</code>, so they use your router:</p>
      <CodeBlock code={`import Link from 'next/link';\n\n<Sidebar groups={groups} active="invoices" linkAs={Link} />`} />

      <h2>Tailwind (optional)</h2>
      <p>
        You don&apos;t need Tailwind. If the app uses Tailwind v4, import the theme and utilities like <code>bg-accent-soft</code>,{' '}
        <code>rounded-card</code> and <code>font-display</code> use the same tokens. Package CSS is in <code>@layer</code>s, so your
        utilities always win.
      </p>
      <CodeBlock lang="css" code={`@import 'tailwindcss';\n@import '@coconutos/ui/tailwind.css';`} />

      <h2>Rules the components already follow</h2>
      <ul>
        <li><strong>Money:</strong> currency code first, grouped, decimals only when there are some: <code>PKR 240,000</code>, <code>AED 12,600.50</code>, <code>−PKR 40,000</code>.</li>
        <li><strong>Dates:</strong> <code>15 Dec 2026</code>; times are 24-hour, <code>16:12</code>.</li>
        <li><strong>Colour:</strong> paper and ink do the work. Chartreuse only means live, selected or the one primary action, and is never text. Violet only ever means AI wrote it. Red is overdue, amber is at risk, blue is info, and they appear only inside data.</li>
        <li><strong>Primary button</strong> is chartreuse <code>#C8F04A</code> with ink text, one per screen. Everything else is outline or ghost.</li>
        <li><strong>Numbers</strong> are computed, never typed in, and say where they come from: <code>62% done, from 14 tasks</code>. They are set in Geist Mono.</li>
        <li><strong>Client pages</strong> lead with the agency&apos;s logo and end with a quiet &ldquo;Powered by Coconut OS&rdquo; footer, which <code>PortalShell</code> and <code>PublicPage</code> add for you.</li>
        <li><strong>Sizes:</strong> controls 40 px on desktop, 48 px on phones; table rows 48 px; side menu 240 px; content max 1280 px.</li>
        <li><strong>Permissions:</strong> hide actions people can&apos;t take, and say who can: &ldquo;Ask Dr. Sana (Client Admin) to approve&rdquo;.</li>
        <li><strong>Accessibility:</strong> every control has a label, focus is always visible, dialogs trap focus, danger confirmations focus Cancel first.</li>
      </ul>

      <div className="next-steps">
        <Link href="/docs/components" className="doc-card"><strong>Components →</strong><span>Live examples, code and props.</span></Link>
        <Link href="/docs/portal" className="doc-card"><strong>Client portal →</strong><span>Every portal screen on a phone.</span></Link>
      </div>
    </article>
  );
}
