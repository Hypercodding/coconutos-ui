import Link from 'next/link';
import { FlowMap, type Flow } from '@/components/FlowMap';

export const metadata = { title: 'Portal flow' };

const FLOWS: Flow[] = [
  {
    id: 'pay', title: 'Pay an invoice', entry: 'WhatsApp or email reminder with a link (/i/<token>), no account',
    summary: 'The money flow. Card goes through Safepay; bank transfers end in "Being checked" until the studio confirms.',
    steps: [
      { route: '/pay', title: 'Invoice and pay options', note: 'Amount, "Was due 24 Nov 2026", card or bank details with Copy.' },
      { route: '/pay/failed', title: 'Card declined', note: 'Plain reason, Try again, or pay by transfer.', branches: [{ route: '/pay/part-paid', title: 'Part paid: shows what is left' }, { route: '/pay/disputed', title: 'Disputed: on hold, Pay anyway' }] },
      { route: '/pay/checking', title: 'Proof sent', note: 'After a transfer the client uploads a screenshot; reminders stop.' },
      { route: '/pay/paid', title: 'Paid', note: 'Receipt and a way into the portal.' },
    ],
  },
  {
    id: 'review', title: 'Approve a design', entry: 'Action card on Home, or a link (/r/<token>)',
    summary: 'Approvals go in order. Only Client Admins approve; others comment and ask the admin.',
    steps: [
      { route: '/', title: 'Home: needs your action', note: 'The first action card is the primary one.' },
      { route: '/review', title: 'Review the design', note: 'Version picker, who approved, comments, sticky Approve bar.', branches: [{ route: '/review', title: 'Ask for changes (round 3 warning)' }] },
      { route: '/review/approved', title: 'Approved', note: 'What happens next; the card leaves Home.' },
    ],
  },
  {
    id: 'quote', title: 'Accept a quote', entry: 'Link from the studio (/q/<token>)',
    summary: 'Options update the total live. High-value quotes ask for a WhatsApp code before accepting.',
    steps: [
      { route: '/quote', title: 'Quote with options', note: 'Overview, timeline, what is included, add-ons, totals.', branches: [{ route: '/quote/old', title: 'Older version: points to the newest' }] },
      { route: '/quote/accepted', title: 'Accepted', note: 'Name, job title and "on behalf of", then a 6-digit code.', branches: [{ route: '/quote/declined', title: 'Declined with a reason' }] },
      { route: '/sign', title: 'On to the contract', note: 'Accepting leads straight into signing.' },
    ],
  },
  {
    id: 'sign', title: 'Sign a contract', entry: 'Link after a quote is accepted (/sign/<token>)',
    summary: 'A short summary first, guided fields with a sticky bar, a code to confirm, then a clear confirmation.',
    steps: [
      { route: '/sign', title: 'In short', note: 'Key terms and who signs in order.', branches: [{ route: '/sign/declined', title: 'Decline with a reason' }] },
      { route: '/sign/contract', title: 'Contract and fields', note: '"1 field left": tap to type, draw or upload a signature.' },
      { route: '/sign/code', title: 'Confirm with a code', note: 'Sent on WhatsApp to the masked number.' },
      { route: '/sign/done', title: 'Signed', note: 'Timeline: countersignature next, then the signed PDF.' },
    ],
  },
  {
    id: 'portal', title: 'Sign in and use the portal', entry: 'portal.<agency>.com or any portal link',
    summary: 'No passwords: a magic link or a code. Expired links explain where the new one goes.',
    steps: [
      { route: '/signin', title: 'Sign in', note: 'Email or WhatsApp number.', branches: [{ route: '/expired', title: 'Expired link: send a new one' }] },
      { route: '/signin/code', title: 'Code', note: 'Six digits, resend after 0:42.' },
      { route: '/', title: 'Home', note: 'Actions, projects, invoices, support, Ask.' },
      { route: '/project', title: 'Project', note: 'Change requests, milestones, to-dos and files.' },
      { route: '/invoices', title: 'Invoices', note: 'Filter, totals, Pay or "Ask Dr. Sana to pay".' },
    ],
  },
  {
    id: 'support', title: 'Get help', entry: 'Support tab, or Ask on Home',
    summary: 'The assistant answers from the client’s own data with sources; if it can’t, it offers a request.',
    steps: [
      { route: '/ask', title: 'Ask the assistant', note: 'Suggestions like "What do we owe?".' },
      { route: '/support', title: 'Requests', note: 'Raise a request from a bottom sheet.' },
      { route: '/thread', title: 'Thread', note: 'Messages with the studio, system events in between.' },
      { route: '/thread/resolved', title: 'Resolved', note: 'Rate 1–5 or reopen.' },
    ],
  },
];

export default function FlowPage() {
  return (
    <article className="prose prose--wide">
      <p className="eyebrow">Client portal</p>
      <h1>Portal flow</h1>
      <p className="lead">
        How a client moves through the portal and the public pages, journey by journey. Every thumbnail is the live screen; click one to
        open it in the <Link href="/docs/portal/prototype">prototype</Link>.
      </p>
      <nav className="flow-index" aria-label="Journeys">
        {FLOWS.map((f) => <a key={f.id} href={`#${f.id}`}>{f.title}</a>)}
      </nav>
      {FLOWS.map((f) => <FlowMap key={f.id} flow={f} />)}
    </article>
  );
}
