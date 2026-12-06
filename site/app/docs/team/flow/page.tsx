import Link from 'next/link';
import { FlowMap, type Flow } from '@/components/FlowMap';

export const metadata = { title: 'Team app flow' };

const FLOWS: Flow[] = [
  {
    id: 'discount', title: 'Discount above the limit', entry: 'Sales edits a quote and sets 18% (limit 15%)',
    summary: 'Sales cannot approve their own request. The quote locks until the Owner decides; the answer shows on Bilal’s Today.',
    steps: [
      { route: '/quotes/Q-0091', role: 'sales', title: 'Quote locked, waiting', note: '“Waiting for Ayesha Khan (Owner)”. Bilal can withdraw.' },
      { route: '/today', role: 'owner', title: 'Owner’s Today', note: 'The approval is in the brief and the to-do list.' },
      { route: '/approvals/discount', role: 'owner', title: 'Approve or reject', note: 'Approve 18%, counter with 15%, or reject with a reason.', branches: [{ route: '/approvals', title: 'All approvals', role: 'owner' }] },
      { route: '/today', role: 'sales', title: 'Bilal sees the answer', note: 'His request item shows the decision.' },
    ],
  },
  {
    id: 'lead', title: 'New lead to quote', entry: 'Meta ad, website form or WhatsApp',
    summary: 'Reply fast with the AI draft, convert the lead, then quote from the deal.',
    steps: [
      { route: '/today', role: 'sales', title: 'Reply first', note: 'Zaitoon Foods, score 82, reply within 2 h.' },
      { route: '/leads/zaitoon', role: 'sales', title: 'Lead and AI draft', note: 'Send the drafted WhatsApp, then Convert.', branches: [{ route: '/leads', title: 'All leads', role: 'sales' }] },
      { route: '/deals', role: 'sales', title: 'Deals board', note: 'The converted lead is a deal; move it through stages.' },
      { route: '/deals/mp', role: 'owner', title: 'Deal page', note: 'Quotes, contacts and activity. Mark won or lost.', branches: [{ route: '/deals/mp', title: 'Viewer: read only', role: 'viewer' }] },
      { route: '/quotes/Q-0087', role: 'owner', title: 'Quote editor', note: 'Line items update totals; send with a message.' },
    ],
  },
  {
    id: 'paid', title: 'Getting paid', entry: 'Finance starts the day on Today',
    summary: 'Confirm bank transfers, chase overdue invoices, record payments. Sales only reads their clients’ invoices.',
    steps: [
      { route: '/today', role: 'finance', title: 'Nadia’s Today', note: '2 payments to confirm, 3 drafts, 3 overdue.' },
      { route: '/receivables', role: 'finance', title: 'Receivables', note: 'Ageing, payments to confirm, follow-up plan.' },
      { route: '/invoices/INV-0142', role: 'finance', title: 'Overdue invoice', note: 'Reminder trail, Send reminder now.' },
      { route: '/invoices/INV-0142/payment', role: 'finance', title: 'Record a payment', note: 'Method, withholding tax, part payment.', branches: [{ route: '/invoices', title: 'Sales: read only, own clients', role: 'sales' }] },
    ],
  },
  {
    id: 'deliver', title: 'Delivering a project', entry: 'A Member starts the day on Today',
    summary: 'Timer, checklist and review. The Manager approves or sends back; costs stay hidden from Members.',
    steps: [
      { route: '/today', role: 'member', title: 'Hamza’s Today', note: 'Late tasks, client feedback, timer running.' },
      { route: '/my-work', role: 'member', title: 'My work', note: 'Tick a task to send it to review.' },
      { route: '/my-work/TSK-0214', role: 'member', title: 'Task', note: 'Checklist, comments, Submit for review.', branches: [{ route: '/my-work/TSK-0214', title: 'Manager: approve or request changes', role: 'manager' }] },
      { route: '/projects/crescent', role: 'manager', title: 'Project', note: 'Milestones, risks, change request, team.' },
      { route: '/workload', role: 'manager', title: 'Workload', note: 'Hamza is at 46 of 40 h; move work.' },
    ],
  },
  {
    id: 'support', title: 'A support ticket', entry: 'Client portal request, email or WhatsApp',
    summary: 'Support works the queue with SLA timers; Sales can follow their own clients’ tickets.',
    steps: [
      { route: '/today', role: 'support', title: 'Hina’s Today', note: 'SLA risks first.' },
      { route: '/tickets', role: 'support', title: 'Tickets', note: 'Views, filters, bulk assign.' },
      { route: '/tickets/T-0318', role: 'support', title: 'Ticket', note: 'AI triage, reply or internal note, resolve.', branches: [{ route: '/tickets/T-0318', title: 'Sales: own client, reply only', role: 'sales' }] },
    ],
  },
  {
    id: 'team', title: 'Inviting people and roles', entry: 'Owner opens Settings',
    summary: 'Invite with a role and team. Managers only see their own team; Finance only sees Money.',
    steps: [
      { route: '/settings', role: 'owner', title: 'Settings', note: 'Company details and settings menu.' },
      { route: '/settings/team', role: 'owner', title: 'Team and invites', note: 'Invite people → pending row.', branches: [{ route: '/settings', title: 'Manager: own team only', role: 'manager' }, { route: '/settings', title: 'Finance: Money only', role: 'finance' }] },
      { route: '/settings/roles', role: 'owner', title: 'Roles', note: 'What each of the 8 roles can see and do.' },
    ],
  },
];

export default function TeamFlowPage() {
  return (
    <article className="prose prose--full">
      <p className="eyebrow">Team app</p>
      <h1>Team app flow</h1>
      <p className="lead">
        The main journeys inside the studio, across roles. Each step is the live screen as that role sees it; click one to open it in the{' '}
        <Link href="/docs/team/prototype">prototype</Link> signed in as that person.
      </p>
      <nav className="flow-index" aria-label="Journeys">
        {FLOWS.map((f) => <a key={f.id} href={`#${f.id}`}>{f.title}</a>)}
      </nav>
      {FLOWS.map((f) => <FlowMap key={f.id} flow={f} kind="team" />)}
    </article>
  );
}
