import Link from 'next/link';
import { CodeBlock } from '@/components/CodeBlock';
import { Frame, demoSource } from '@/components/Preview';

export const metadata = { title: 'Client portal' };

const SCREENS = [
  { slug: 'portal-shell', title: 'Home', path: '/portal', note: 'Actions first, then projects, invoices and the assistant.' },
  { slug: 'page-project', title: 'Project', path: '/portal/projects/[id]', note: 'Change requests, milestones and to-dos.' },
  { slug: 'invoices', title: 'Pay an invoice', path: '/i/<token>', note: 'Public, no account. Card or bank transfer with copy buttons.' },
  { slug: 'page-quote', title: 'Quote', path: '/q/<token>', note: 'Optional add-ons recalculate the total live.' },
  { slug: 'page-sign', title: 'Sign a contract', path: '/sign/<token>', note: 'Guided fields, then type, draw or upload a signature.' },
  { slug: 'page-review', title: 'Review a design', path: '/r/<token>', note: 'Approvals, comments and a sticky approve bar.' },
  { slug: 'page-expired', title: 'Expired link', path: 'any link', note: 'A plain reason and one next step.' },
];

export default function PortalPage() {
  return (
    <article className="prose prose--wide">
      <p className="eyebrow">Client portal</p>
      <h1>Every portal screen, on a phone</h1>
      <p className="lead">
        The portal is phone-first (390 px) and becomes a desktop layout at 768 px. It shows the agency&apos;s brand, never CoconutOS.
        These are live pages built only from <code>@coconutos/ui/portal</code>; scroll and tap them.
      </p>

      <h2>Ground rules</h2>
      <ul>
        <li><strong>Agency brand.</strong> The header shows the workspace&apos;s tile or logo and name.</li>
        <li><strong>Phone sizes.</strong> Buttons 48 px (52 px for the main action), inputs 48 px, tap targets at least 44 px.</li>
        <li><strong>Client words.</strong> &ldquo;Was due 24 Nov 2026&rdquo;, &ldquo;Being checked&rdquo;, &ldquo;Your decision&rdquo;. Buttons are a verb and an object.</li>
        <li><strong>Permissions.</strong> Only Client Admins approve and pay; others see &ldquo;Ask {'{Name}'} (Client Admin) to approve&rdquo;. Enforce it on the server too.</li>
        <li><strong>Errors and expired links</strong> have a plain reason and one primary next step.</li>
      </ul>

      <div className="phones">
        {SCREENS.map((s) => (
          <figure key={s.slug} className="phone-card">
            <Frame path={`/examples/${s.slug}`} width={390} height={760} title={`${s.title} screen`} />
            <figcaption>
              <strong>{s.title}</strong> <code>{s.path}</code>
              <span>{s.note}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      <h2>Start the portal layout</h2>
      <CodeBlock
        title="app/portal/layout.tsx"
        code={`'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PortalShell, portalNav } from '@coconutos/ui/portal';

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const active = usePathname().split('/')[2] ?? 'home';
  return (
    <PortalShell
      brand={{ name: 'Coconut Studio' }}
      clientName="Crescent Clinics"
      user={{ name: 'Dr. Sana Mir', initials: 'SM', role: 'Client Admin', isAdmin: true }}
      nav={portalNav((k) => (k === 'home' ? '/portal' : \`/portal/\${k}\`))}
      active={active}
      accountHref="/portal/settings"
      askHref="/portal/ask"
      linkAs={Link}
    >
      {children}
    </PortalShell>
  );
}`}
      />
      <h2>Home screen source</h2>
      <CodeBlock title="portal home" code={demoSource('portal-shell')} />
      <p>
        Every screen recipe, with the states (part paid, card failed, disputed, declined and more), is in the{' '}
        <Link href="/docs/guides/portal">portal guide</Link>.
      </p>
    </article>
  );
}
