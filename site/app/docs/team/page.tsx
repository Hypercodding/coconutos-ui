import Link from 'next/link';
import type { Role } from '@coconutos/ui';
import { RoleMatrix } from '@/components/RoleMatrix';
import { PEOPLE, ROLES } from '@/team/people';

export const metadata = { title: 'Team app' };

const NOTES: Record<Role, string> = {
  owner: 'Everything, including billing, deleting the workspace and ownership.',
  admin: 'Same menu as the Owner; billing, deleting the workspace and ownership are hidden inside Settings.',
  manager: 'No Receivables, no costs or margins. Settings limited to their team.',
  sales: 'Projects assigned only. Invoices read, own clients. No Workload, Receivables, Expenses or Settings.',
  member: 'Clients and Projects assigned only. No Leads, Deals, Quotes, Invoices or Approvals.',
  finance: 'Deals, Clients, Quotes and Contracts view only. Tickets billing only. Settings: money only.',
  support: 'Projects view only. No Leads, Deals, Quotes, Contracts, Invoices, Expenses or Settings.',
  viewer: 'No Today. Everything view only, no export. No My work, Expenses, Approvals or Settings.',
};

export default function TeamPage() {
  return (
    <article className="prose prose--wide">
      <p className="eyebrow">Team app</p>
      <h1>The studio side, for every role</h1>
      <p className="lead">
        The team app is where the studio works: Today, approvals, leads and deals, quotes and contracts, projects, invoices, tickets and
        settings. It follows the <em>Coconut OS Product Design v1</em> canvas screen by screen, built only from <code>@coconutos/ui</code>.
        What a person sees depends on their role.
      </p>
      <ul>
        <li><Link href="/docs/team/flow">Team app flow</Link>: the main journeys across roles, step by step.</li>
        <li><Link href="/docs/team/designs">Screen designs</Link>: every screen, live, per role, on desktop and phone.</li>
        <li><Link href="/docs/team/prototype">Prototype</Link>: one clickable app with a role switch.</li>
      </ul>

      <h2>Eight roles</h2>
      <p>Each role has one person in the prototype, the same names the design uses.</p>
      <div className="role-wrap">
        <table className="role-table">
          <thead><tr><th>Role</th><th>Person</th><th style={{ textAlign: 'start' }}>What changes</th></tr></thead>
          <tbody>
            {ROLES.map((r) => (
              <tr key={r}>
                <td><strong>{PEOPLE[r].label}</strong></td>
                <td>{PEOPLE[r].name}</td>
                <td style={{ textAlign: 'start' }}>{NOTES[r]} <Link href={`/docs/team/prototype?role=${r}`}>Open as {PEOPLE[r].first}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Menu by role</h2>
      <p>
        From <code>ROLE_ACCESS</code> in the package (the design&apos;s sidebar matrix). Items a role cannot use are not shown and their URLs
        return &quot;This page isn&apos;t available&quot;. Words show a narrower scope. <code>navForRole()</code> builds the menu; always check
        permissions on the server too.
      </p>
      <RoleMatrix />

      <h2>Phones</h2>
      <p>
        Below 1024 px the side menu becomes a drawer; below 768 px a bottom bar shows Today, Search, + New, Notifications and Menu for
        every role (Viewer: Dashboard instead of Today, no + New).
      </p>
    </article>
  );
}
