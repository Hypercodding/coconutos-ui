'use client';
import { useEffect, useMemo, useState } from 'react';
import { Lock, Plus, RefreshCw, Sparkles } from 'lucide-react';
import {
  AIEyebrow, Badge, Button, KpiTile, PageHeader, Progress, Select, Textarea, useToast, type Tone,
} from '@coconutos/ui';
import type { TeamRoutes } from '../App';
import { TeamShell } from '../Shell';
import { useTeam } from '../store';

/* ------------------------------------------------------------------ */
/* Shared bits                                                          */
/* ------------------------------------------------------------------ */

type Chip = { label: string; tone: Tone };
type Act = { label: string; href?: string; onClick?: () => void; variant?: 'primary' | 'secondary' | 'ai' | 'danger-ghost'; done?: string };
interface Item {
  id: string;
  cat?: string;
  kind: string;
  chips?: Chip[];
  title: string;
  detail?: string;
  quote?: string;
  quoteBy?: string;
  draftTo?: string;
  draft?: string;
  draftLines?: string[];
  note?: React.ReactNode;
  primary?: Act;
  second?: Act;
  third?: Act;
  /** Someone else's item (Manager team view): open, comment or reassign only. */
  readOnly?: string;
  noSnooze?: boolean;
  /** Hidden because something on another screen settled it. Counts as done. */
  settled?: boolean;
}

const TODAY = 'Tuesday, 1 December';

function useDone() {
  const { role, get, put } = useTeam();
  const toast = useToast();
  const key = `done.${role}`;
  const done = get<string[]>(key, []);
  const finish = (id: string, message: string) => {
    put(key, [...done, id]);
    toast.undo(message, () => put(key, done));
  };
  return { done, finish };
}

function Brief({ meta, lines }: { meta: string; lines: React.ReactNode[] }) {
  const toast = useToast();
  return (
    <section className="tw-brief" aria-labelledby="tw-brief">
      <div className="tw-brief__head">
        <h2 id="tw-brief"><Sparkles aria-hidden="true" />Your daily brief</h2>
        <div className="tw-brief__tools">
          <span>{meta}</span>
          <Button size="sm" variant="ai" leadingIcon={<RefreshCw />} onClick={() => toast.success('Brief written again from records you can see.')}>Regenerate</Button>
          <Button size="sm" variant="ai" onClick={() => toast.success('Sent to your WhatsApp.')}>Send me this on WhatsApp</Button>
        </div>
      </div>
      {lines.map((l, i) => <p key={i}>{l}</p>)}
    </section>
  );
}

function Head({ name, extra, date = TODAY }: { name: string; extra?: React.ReactNode; date?: string }) {
  return (
    <div className="tw-head">
      <div>
        <span className="tw-head__date">{date}</span>
        <h1>Good morning, {name}</h1>
      </div>
      {extra && <div className="tw-head__actions">{extra}</div>}
    </div>
  );
}

function LinkBtn({ href, children, variant = 'secondary' }: { href: string; children: React.ReactNode; variant?: string }) {
  return <a className={`cos-btn cos-btn--${variant} cos-btn--md`} href={href}>{children}</a>;
}

function Pills({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="tw-pills" role="group" aria-label="Filter">
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={value === o} className={value === o ? 'tw-pill tw-pill--on' : 'tw-pill'} onClick={() => onChange(o)}>{o}</button>
      ))}
    </div>
  );
}

function ActButton({ a, item, onDone, first }: { a: Act; item: Item; onDone: (id: string, msg: string) => void; first?: boolean }) {
  const { go } = useTeam();
  const variant = a.variant ?? (first ? 'primary' : 'secondary');
  const run = () => {
    a.onClick?.();
    if (a.done) onDone(item.id, a.done);
    if (a.href) go(a.href);
  };
  return <Button size="sm" variant={variant} onClick={run}>{a.label}</Button>;
}

function ItemCard({ it, onDone, lead }: { it: Item; onDone: (id: string, msg: string) => void; lead?: boolean }) {
  return (
    <li className={it.readOnly ? 'tw-item tw-item--ro' : 'tw-item'}>
      <div className="tw-item__chips">
        <Badge size="dense">{it.kind}</Badge>
        {it.chips?.map((c) => <Badge key={c.label} size="dense" tone={c.tone}>{c.label}</Badge>)}
        {it.readOnly && <Badge size="dense" tone="neutral">{it.readOnly}</Badge>}
      </div>
      <strong className="tw-item__title">{it.title}</strong>
      {it.detail && <span className="tw-item__detail">{it.detail}</span>}
      {it.quote && <blockquote className="tw-quote">“{it.quote}” <span>· {it.quoteBy}</span></blockquote>}
      {(it.draft || it.draftLines) && (
        <div className="tw-draft">
          <AIEyebrow>{it.draftLines ? it.draftTo : `AI draft · ${it.draftTo}`}</AIEyebrow>
          {it.draft && <p>{it.draft}</p>}
          {it.draftLines?.map((l) => <p key={l}>{l}</p>)}
        </div>
      )}
      {it.note && <div className="tw-waiting">{it.note}</div>}
      <div className="tw-item__actions">
        {it.primary && <ActButton a={it.primary} item={it} onDone={onDone} first={lead} />}
        {it.second && <ActButton a={it.second} item={it} onDone={onDone} />}
        {it.third && <ActButton a={it.third} item={it} onDone={onDone} />}
        {!it.readOnly && !it.noSnooze && <Button size="sm" variant="ghost" onClick={() => onDone(it.id, `Snoozed until tomorrow 09:00: ${it.title}`)}>Snooze</Button>}
        {!it.readOnly && <Button size="sm" variant="ghost" onClick={() => onDone(it.id, `Dismissed: ${it.title}`)}>Dismiss</Button>}
      </div>
    </li>
  );
}

function DoneBar({ done, total }: { done: number; total: number }) {
  const toast = useToast();
  return (
    <div className="tw-donebar">
      <Progress value={Math.round((done / total) * 100)} warnAt={null} label={`${done} of ${total} done today`} valueText="" aria-label={`${done} of ${total} items done today`} />
      <p className="tw-small">
        <button type="button" className="tw-linkbtn" onClick={() => toast.info('Completed items show here with who did what.')}>Show completed</button> · Sent by mistake? Undo shows for 10 s after Send
      </p>
    </div>
  );
}

/** A "To do today" list: filters, items, done bar. */
function TodoList({ title = 'To do today', items, filters, catOf, baseDone, total, sub }: {
  title?: string; items: Item[]; filters?: string[]; catOf?: (i: Item) => string[]; baseDone: number; total: number; sub?: React.ReactNode;
}) {
  const { done, finish } = useDone();
  const [f, setF] = useState('All');
  const open = items.filter((i) => !i.settled && !done.includes(i.id));
  const shown = open.filter((i) => f === 'All' || (catOf ? catOf(i).includes(f) : i.cat === f));
  const doneCount = Math.min(total, baseDone + done.length + items.filter((i) => i.settled).length);
  return (
    <section className="tw-card" aria-labelledby="tw-todo">
      <div className="tw-card__head">
        <h2 id="tw-todo">{title} · {open.length}</h2>
        {filters && <Pills options={filters} value={f} onChange={setF} />}
      </div>
      {sub}
      {shown.length ? (
        <ul className="tw-items">{shown.map((it, i) => <ItemCard key={it.id} it={it} onDone={finish} lead={i === 0} />)}</ul>
      ) : (
        <p className="tw-empty">Nothing left here. Good work.</p>
      )}
      <DoneBar done={doneCount} total={total} />
    </section>
  );
}

function Side({ title, action, children, tone }: { title: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; tone?: 'warn' }) {
  return (
    <section className={tone === 'warn' ? 'tw-card tw-card--warn' : 'tw-card'}>
      <div className="tw-card__head"><h2>{title}</h2>{action}</div>
      {children}
    </section>
  );
}

function Meetings({ list }: { list: Array<[string, string, string]> }) {
  return (
    <Side title="Meetings" action={<a className="tw-link" href="#/calendar">Open calendar</a>}>
      <ul className="tw-meet">
        {list.map(([t, title, sub]) => <li key={title}><span>{t}</span><div><strong>{title}</strong><small>{sub}</small></div></li>)}
      </ul>
    </Side>
  );
}

function Facts({ rows }: { rows: Array<[React.ReactNode, React.ReactNode]> }) {
  return (
    <dl className="tw-facts">
      {rows.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
  );
}

function Grid({ main, side }: { main: React.ReactNode; side: React.ReactNode }) {
  return <div className="tw-grid"><div className="tw-col">{main}</div><div className="tw-col">{side}</div></div>;
}

/* ------------------------------------------------------------------ */
/* Today                                                                */
/* ------------------------------------------------------------------ */

function TodayOwner({ admin }: { admin?: boolean }) {
  const { get, person } = useTeam();
  const discount = get<string>('discount', 'pending');
  const countersigned = get('countersigned', false);
  const payLeft = ['pay.zaitoon', 'pay.kohsar'].filter((k) => get(k, 'open') === 'open').length;
  if (admin) return <TodayAdmin />;
  const items: Item[] = [
    { id: 'lead', kind: 'New lead', chips: [{ label: 'AI draft ready', tone: 'ai' }, { label: 'Reply within 2 h', tone: 'danger' }], title: 'Zaitoon Foods asked about a catering app', detail: 'From a Meta ad, 25 min ago · score 82 · you are the owner', primary: { label: 'Review draft', href: '/leads' }, settled: get<string>('lead.zaitoon', 'new') !== 'new' },
    { id: 'approval', kind: 'Approval', chips: [{ label: 'Waiting since yesterday', tone: 'danger' }], title: 'Approve an 18% discount for Desert Rose Interiors', detail: 'Brand refresh quote, AED 42,000 · requested by Bilal (Sales) · limit is 15%', primary: { label: 'Open approval', href: '/approvals/discount' }, settled: discount !== 'pending' },
    { id: 'contract', kind: 'Contract', chips: [{ label: 'Client signed 2 h ago', tone: 'neutral' }], title: 'Countersign the Crescent Clinics retainer', detail: 'PKR 180,000 a month for 12 months · signed by Dr. Sana Mir', primary: { label: 'Countersign', href: '/contracts' }, settled: countersigned },
    { id: 'margalla', kind: 'Follow-up', chips: [{ label: 'AI draft ready', tone: 'ai' }, { label: 'Quote viewed 3 times', tone: 'neutral' }], title: 'Check in with Margalla Properties', detail: 'Website redesign, PKR 1,850,000 · sent 5 days ago, not accepted yet', primary: { label: 'Review draft', href: '/deals' } },
    { id: 'alnoor', kind: 'Overdue invoice', chips: [{ label: 'AI draft ready', tone: 'ai' }, { label: '7 days late', tone: 'danger' }, { label: 'Auto · +7 reminder at 10:00', tone: 'info' }], title: 'Al Noor Dental has not paid INV-0142', detail: 'PKR 240,000 · reminders sent at 0 and +3 days · last opened yesterday', primary: { label: 'Call or message', href: '/receivables' } },
    { id: 'ticket', kind: 'Ticket', chips: [{ label: 'SLA 75% used', tone: 'warning' }], title: 'Checkout page shows an error', detail: 'Zaitoon Foods · high priority · assigned to Hina (Support)', primary: { label: 'Open ticket', href: '/tickets' }, settled: get<string>('ticket.checkout', 'open') === 'resolved' },
    { id: 'photos', kind: 'Waiting on client', chips: [{ label: 'AI draft ready', tone: 'ai' }, { label: 'Waiting 4 days', tone: 'neutral' }], title: 'Crescent Clinics has not sent the doctor photos', detail: 'Website project · asked 27 Nov · the Design milestone is waiting on them', primary: { label: 'Send reminder', done: 'Reminder sent to Dr. Sana Mir on WhatsApp' } },
    { id: 'renewal', kind: 'Renewal', chips: [{ label: 'AI draft ready', tone: 'ai' }, { label: 'Ends in 30 days', tone: 'neutral' }], title: 'Margalla Properties hosting and care plan renews on 31 Dec', detail: 'PKR 45,000 a month · alerts at 60, 30 and 7 days · renewal quote drafted', primary: { label: 'Review draft', href: '/quotes' } },
    { id: 'notes', kind: 'Meeting notes', chips: [{ label: 'AI draft ready', tone: 'ai' }, { label: 'Yesterday 16:00', tone: 'neutral' }], title: 'Log notes for the meeting with Kohsar Realty', detail: 'Notes, outcome and next step · AI wrote a summary from the Meet transcript', primary: { label: 'Log notes', done: 'Notes saved to Kohsar Realty' } },
  ];
  const cat: Record<string, string[]> = { lead: ['Sales'], margalla: ['Sales'], renewal: ['Sales'], notes: ['Sales'], alnoor: ['Money'], approval: ['Approvals'], contract: ['Approvals'] };
  return (
    <TeamShell active="today">
      <Head name={person.first} extra={<Button leadingIcon={<Plus />}>New</Button>} />
      <Brief
        meta="Written by AI at 07:30 from records you can see"
        lines={[
          <>3 things need you before noon: approve Bilal&apos;s 18% discount for Desert Rose, countersign the Crescent Clinics contract, and reply to the new Zaitoon Foods lead.</>,
          <>Cash: PKR 380,000 collected yesterday (Kohsar Realty and Zaitoon Foods). PKR 1.2M collected this week of PKR 1.6M due. Al Noor Dental is 7 days late on <a href="#/invoices">INV-0142</a> (PKR 240,000).</>,
          <>Delivery: the <a href="#/projects">Crescent Clinics website</a> is 2 days behind on its Design milestone, and Hamza has 46 of 40 hours booked this week.</>,
          <>Sales: Margalla Properties said they will decide by Friday 4 Dec <span className="tw-unsure">Not sure, check the WhatsApp thread.</span></>,
        ]}
      />
      <Grid
        main={<TodoList items={items} filters={['All', 'Sales', 'Money', 'Approvals']} catOf={(i) => cat[i.id] ?? []} baseDone={4} total={13} />}
        side={
          <>
            <Meetings list={[['11:00', 'Kickoff: Crescent Clinics retainer', 'Google Meet · 45 min · 3 people'], ['15:00', 'Margalla Properties: proposal call', 'Booked through your link · 20 min']]} />
            <Side title="Money this week">
              <Progress value={75} warnAt={null} label="Collected" valueText="PKR 1.2M of 1.6M" aria-label="75% of this week's due amount collected" />
              <Facts rows={[
                ['Payments to confirm', payLeft ? <a href="#/invoices">{payLeft} bank transfer{payLeft === 1 ? '' : 's'}</a> : 'None'],
                ['Ready to invoice', <a key="r" href="#/invoices">PKR 420,000</a>],
              ]} />
            </Side>
          </>
        }
      />
    </TeamShell>
  );
}

function TodayAdmin() {
  const items: Item[] = [
    { id: 'wa', kind: 'Integration warning', chips: [{ label: 'Needs action', tone: 'warning' }], title: 'WhatsApp quality rating dropped to Medium', detail: 'Meta says too many messages went unanswered in the last 7 days. At Low, Meta limits how many people you can message. 14 chats wait over 24 h, most in Sales.', primary: { label: 'Open Integrations', href: '/settings' }, second: { label: 'Remind Sales leads', done: 'Reminder sent to Bilal Ahmed and Ali Hassan' } },
    { id: 'meta', kind: 'Integration warning', chips: [{ label: 'Needs action', tone: 'warning' }], title: 'Meta Lead Ads: 2 forms stopped sending leads on 29 Nov', detail: '"Clinic websites" and "Catering apps" forms · token still valid · field mapping error. Coconut OS Support asked for read-only access to help.', primary: { label: 'Fix mapping', href: '/settings' }, second: { label: 'Review support request', href: '/approvals' } },
    { id: 'auto', kind: 'Failed automation run', chips: [{ label: 'Stopped', tone: 'danger' }], title: 'Hand-over for the Crescent Clinics retainer stopped at "Add a tax rate"', detail: 'Run at 08:06 · steps 1–3 done (project, portal access, folder) · invoice draft step needs a 16% rate for this service', primary: { label: 'Fix and retry', done: 'Tax rate added · run finished' }, second: { label: 'See run', onClick: () => undefined }, noSnooze: true },
    { id: '2fa', kind: 'Approval', chips: [{ label: 'Locked out', tone: 'danger' }], title: 'Usman Tariq asked for a two-step sign-in reset', detail: 'Lost his phone · last sign-in 30 Nov 18:40, Lahore · call his saved number before you approve', primary: { label: 'Review', href: '/approvals' } },
    { id: 'invites', kind: 'Pending invites', chips: [{ label: '3 days', tone: 'neutral' }], title: '2 invites are not accepted yet', detail: 'Fatima Noor (Member, Production) and Ali Hassan (Sales) · sent 28 Nov · the system reminded them once', primary: { label: 'Resend both', done: 'Invites sent again to Fatima Noor and Ali Hassan' }, second: { label: 'Copy links', onClick: () => undefined }, noSnooze: true },
    { id: 'sec', kind: 'Security', chips: [{ label: '2FA due 7 Dec', tone: 'warning' }], title: '3 people have not turned on two-step sign-in', detail: 'Hamza Ali, Usman Tariq and Bilal Ahmed · the workspace requires 2FA from 7 Dec · after that they must set it up at sign-in', primary: { label: 'Send reminder', done: 'Reminder sent to 3 people' }, second: { label: 'Open Security', href: '/settings' }, noSnooze: true },
    { id: 'dupes', kind: 'Data', chips: [{ label: 'This week', tone: 'neutral' }], title: '12 possible duplicate contacts', detail: 'Mostly from the 30 Nov import · e.g. "Dr. Imran Shah" and "Imran Shah (Al Noor)"', primary: { label: 'Review duplicates', href: '/clients' } },
    { id: 'import', kind: 'Import', chips: [{ label: 'Finished 09:48', tone: 'success' }], title: 'Clients.xlsx imported: 186 clients, 342 contacts', detail: '4 rows skipped (no name) · undo available until 8 Dec · nobody was messaged', primary: { label: 'See results', href: '/clients' }, noSnooze: true },
  ];
  return (
    <TeamShell active="today">
      <Head name="Omar" extra={<LinkBtn href="#/settings">Settings</LinkBtn>} />
      <Brief
        meta="Written by AI at 07:30 · set-up and health items"
        lines={[
          '2 integrations need you: WhatsApp quality dropped to Medium and 2 Meta Lead Ads forms stopped on 29 Nov.',
          '1 automation run failed at the Crescent Clinics hand-over: a tax rate is missing.',
          'People: 2 invites unanswered for 3 days, 3 people still without 2FA before the 7 Dec deadline, and Usman needs a 2FA reset.',
        ]}
      />
      <Grid
        main={<TodoList title="Set-up and health" items={items} baseDone={1} total={9} />}
        side={
          <>
            <Side title="Workspace health">
              <Facts rows={[
                ['Integrations', '6 connected · 1 warning · 1 error'], ['Automations', '14 on · 1 failed run in 24 h'], ['People', '11 of 15 seats · 2 invites pending'],
                ['Two-step sign-in', '8 of 11 people'], ['AI credits', '640 of 1,000 used this month'], ['Last backup', 'Today 02:00 · kept 35 days'], ['Audit log', '42 events today'],
              ]} />
              <p className="tw-small">Admin view: plan, billing, deleting the workspace and ownership stay with Ayesha (Owner).</p>
            </Side>
            <Side title="Your own work" action={<a className="tw-link" href="#/my-work">My work</a>}>
              <Facts rows={[['Tasks due today', '1 · update TVC project template'], ['Meetings', '15:00 Investor update · Office']]} />
            </Side>
          </>
        }
      />
    </TeamShell>
  );
}

function TodayManager() {
  const [view, setView] = useState<'mine' | 'team'>('team');
  const toast = useToast();
  const items: Item[] = [
    { id: 'welcome', kind: 'Approval', chips: [{ label: 'Client waiting', tone: 'info' }, { label: 'Yours', tone: 'success' }], title: 'Approve the welcome message to Crescent Clinics', detail: 'Social media retainer signed 08:05 · goes to Dr. Sana Mir and Ali Raza on WhatsApp and email', primary: { label: 'Review and approve', href: '/approvals' } },
    { id: 'review', kind: 'Task review', chips: [{ label: '2 waiting', tone: 'warning' }, { label: 'Yours', tone: 'success' }], title: 'Hamza submitted 2 tasks for your review', detail: 'December Instagram grid (Desert Rose) · Sitemap v2 (Crescent Clinics) · review is on for both projects', primary: { label: 'Review', href: '/my-work' } },
    { id: 'setup', kind: 'Set-up', chips: [{ label: 'New project', tone: 'info' }, { label: 'Yours', tone: 'success' }], title: 'Crescent Clinics social media retainer: 2 tasks have no one assigned', detail: 'New project set-up checklist (F10) · 7 of 9 done', primary: { label: 'Open checklist', href: '/projects' } },
    { id: 'sana', kind: 'Waiting on client', chips: [{ label: 'AI draft ready', tone: 'ai' }, { label: '2 days overdue', tone: 'danger' }, { label: 'Yours', tone: 'success' }], title: 'Dr. Sana Mir has not answered on About page v2', detail: 'Crescent Clinics website · sent for approval 27 Nov with a 3-day feedback date', primary: { label: 'Send reminder', done: 'Reminder sent to Dr. Sana Mir' } },
    { id: 'risk', kind: 'Project at risk', chips: [{ label: '2 days behind', tone: 'warning' }, { label: 'Yours', tone: 'success' }], title: 'Crescent Clinics website: Design milestone is late', detail: 'Moved from 28 Nov to 4 Dec · 42% done · 2 tasks overdue in the milestone', primary: { label: 'Open project', href: '/projects' } },
    { id: 'hamza', kind: 'Overdue task', chips: [{ label: '3 days late', tone: 'danger' }], readOnly: "Hamza's item · read only", title: 'Final homepage mockups (Design milestone)', detail: 'Owner: Hamza Ali · Crescent Clinics website · 10.5 of 12 h logged · Hamza is at 115% this week', primary: { label: 'Open task', href: '/my-work' }, second: { label: 'Comment', onClick: () => toast.success('Comment added for Hamza') }, third: { label: 'Reassign', onClick: () => toast.info('Pick someone: Usman Tariq has 10 h free this week.') } },
    { id: 'usman', kind: 'Overdue task', chips: [{ label: '1 day late', tone: 'warning' }], readOnly: "Usman's item · read only", title: 'Deploy the checkout fix to the Zaitoon app', detail: 'Owner: Usman Tariq · Zaitoon Foods ordering app · going live today 14:00', primary: { label: 'Open task', href: '/projects' }, second: { label: 'Comment', onClick: () => toast.success('Comment added for Usman') } },
    { id: 'bilal', kind: 'Reply to lead', chips: [{ label: 'AI draft ready', tone: 'ai' }], readOnly: "Bilal's item · read only", title: 'Hassan Autos wants a showroom website', detail: 'Owner: Bilal Ahmed · waiting 2 h · only Bilal can send his draft; you can reassign the lead', primary: { label: 'Open lead', href: '/leads' }, second: { label: 'Reassign', onClick: () => toast.info('Reassign to someone in Sales.') } },
  ];
  const shown = view === 'mine' ? items.filter((i) => !i.readOnly) : items;
  return (
    <TeamShell active="today">
      <Head name="Sara" extra={
        <div className="tw-seg" role="group" aria-label="Whose items">
          <button type="button" aria-pressed={view === 'mine'} onClick={() => setView('mine')}>My items · 6</button>
          <button type="button" aria-pressed={view === 'team'} onClick={() => setView('team')}>Team view · 11</button>
        </div>
      } />
      <p className="tw-rule"><b>Rule</b>Team view shows everyone in the Design team. Items owned by others are read only: you can open, comment or reassign, but only the owner sends their drafts or ticks their items done. Items waiting on someone else for more than 2 working days also show here.</p>
      <Brief
        meta="Written by AI at 07:30 · team view, from your team's records"
        lines={[
          "Design team: 5 tasks are overdue, 2 of them Hamza's. Hamza is booked 46 of 40 h this week; Usman has 10 h free.",
          'Crescent Clinics website is at risk: the Design milestone moved to 4 Dec and Dr. Sana has not answered on About page v2 for 2 days.',
          '3 things wait for you: the Crescent retainer welcome message and 2 task reviews from Hamza.',
        ]}
      />
      <Grid
        main={<TodoList title={view === 'team' ? 'Team items today' : 'My items today'} items={shown} baseDone={2} total={13} sub={<p className="tw-small">Sorted by urgency{view === 'team' ? ' · 3 yours to act on' : ''}</p>} />}
        side={
          <>
            <Side title="Design team this week" action={<a className="tw-link" href="#/workload">Workload</a>}>
              <Progress value={115} label="Hamza Ali" valueText="46 of 40 h · 115%" aria-label="Hamza Ali: 46 of 40 h · 115%" warnAt={85} />
              <Progress value={92} label="Sara Javed (you)" valueText="37 of 40 h · 92%" warnAt={85} />
              <Progress value={75} label="Usman Tariq" valueText="30 of 40 h · 75%" warnAt={85} />
              <p className="tw-small">Green under 85% · amber 85–100% · red over 100%. Grey blocks are leave.</p>
            </Side>
            <Side title="Team numbers" action={<a className="tw-link" href="#/dashboard">Team dashboard</a>}>
              <Facts rows={[['Tasks overdue', '5'], ['Tasks due today', '4'], ['Projects at risk', '2 of 4'], ['Client feedback overdue', '1'], ['Team deals won this month', 'PKR 1.35M']]} />
              <p className="tw-small">Costs and margins are never shown to Managers.</p>
            </Side>
            <Meetings list={[['11:00', 'Kickoff: Crescent Clinics retainer', 'Google Meet · 45 min'], ['16:30', 'Hero options with Hamza', 'Office · 30 min']]} />
          </>
        }
      />
    </TeamShell>
  );
}

function TodaySales() {
  const { get, put } = useTeam();
  const toast = useToast();
  const discount = get<string>('discount', 'pending');
  const pct = get('discount.pct', 18);
  const lead = get<string>('lead.zaitoon', 'new');
  const discountItem: Item = discount === 'approved'
    ? { id: 'disc', cat: 'Approvals', kind: 'Your request', chips: [{ label: 'Approved by Ayesha', tone: 'success' }], title: `${pct}% discount on Brand refresh for Desert Rose Interiors`, detail: 'Quote Q-0091 · AED 42,000', note: <><b>Approved by Ayesha Khan (Owner)</b>{pct}% applied. Quote Q-0091 is ready to send.</>, primary: { label: 'Send quote', href: '/quotes' } }
    : discount === 'rejected'
      ? { id: 'disc', cat: 'Approvals', kind: 'Your request', chips: [{ label: 'Rejected', tone: 'danger' }], title: '18% discount on Brand refresh for Desert Rose Interiors', detail: 'Quote Q-0091 · AED 42,000', note: <><b>Rejected by Ayesha Khan (Owner)</b>&quot;{get<string>('discount.reason', 'Stay at 15%; offer faster delivery instead.')}&quot; Discount reset to 15%. You can ask again with a new reason.</>, primary: { label: 'Open quote', href: '/quotes' } }
      : { id: 'disc', cat: 'Approvals', kind: 'Your request', chips: [{ label: 'Waiting 1 day', tone: 'warning' }], title: '18% discount on Brand refresh for Desert Rose Interiors', detail: 'Quote Q-0091 · AED 42,000 · limit is 15% · quote locked until decided', note: <><b>Waiting for Ayesha Khan (Owner)</b>You can&apos;t approve your own request. Sent 30 Nov at 16:40. If it is still open on 2 Dec, Ayesha gets one reminder and it shows on her Today.</>, primary: { label: 'Open quote', href: '/quotes', variant: 'secondary' }, second: { label: 'Withdraw request', variant: 'danger-ghost', onClick: () => { put('discount', 'withdrawn'); toast.undo('Request withdrawn. The quote is back at 15%.', () => put('discount', 'pending')); } } };
  const items: Item[] = [
    { id: 'zaitoon', cat: 'Leads', kind: 'New lead', chips: [{ label: 'Reply within 2 h', tone: 'danger' }], title: 'Zaitoon Foods asked about a catering ordering app', detail: 'Kamran Sheikh, CEO · Meta ad, 25 min ago · score 82 · PKR 1,400,000 budget', draftTo: 'WhatsApp to Kamran Sheikh', draft: 'Assalam o Alaikum Kamran sahib, thank you for your interest. We built your packaging design earlier this year, so we already know the brand. Could we do a 20-minute call today or tomorrow to understand the ordering flow you need?', primary: { label: 'Send on WhatsApp', onClick: () => put('lead.zaitoon', 'replied'), done: 'Sent on WhatsApp to Kamran Sheikh' }, second: { label: 'Edit', href: '/leads' }, settled: lead !== 'new' },
    { id: 'hassan', cat: 'Leads', kind: 'New lead', chips: [{ label: 'Waiting 2 h', tone: 'warning' }], title: 'Hassan Autos wants a showroom website', detail: 'Lahore · website form · score 61 · budget PKR 350,000', draftTo: 'Email to Hassan Raza', draft: 'Hello Hassan, thanks for getting in touch about a website for your showroom. Here is a short list of questions so I can send you a price by Thursday.', primary: { label: 'Send email', done: 'Email sent to Hassan Raza' }, second: { label: 'Edit', href: '/leads' } },
    { ...discountItem, settled: discount === 'withdrawn' },
    { id: 'indus', cat: 'Follow-ups', kind: 'Follow-up', chips: [{ label: 'Proposal due Fri', tone: 'info' }], title: 'Send discovery notes to Indus Textiles', detail: 'ERP dashboard · PKR 2,200,000 · Qualified · call was yesterday 14:00', draftTo: 'Email to Ahmed Raza', draft: 'Dear Ahmed sahib, thank you for your time yesterday. Attached are the notes from our call and the 3 reports you want first. I will share the proposal by Friday.', primary: { label: 'Review draft', href: '/deals' } },
    { id: 'paksolar', cat: 'Follow-ups', kind: 'Follow-up', chips: [{ label: 'Quote not opened', tone: 'neutral' }], title: 'Pak Solar Traders has not opened the website refresh quote', detail: 'PKR 480,000 · sent 6 days ago · valid until 8 Dec', primary: { label: 'Call Imtiaz', done: 'Call logged with Imtiaz' } },
    { id: 'shifa', cat: 'Follow-ups', kind: 'Meeting prep', chips: [{ label: 'Today 12:30', tone: 'neutral' }], title: 'Prepare for the Shifa Physio intro call', detail: 'Clinic booking site · PKR 650,000 · New · 2 earlier messages', primary: { label: 'Open deal', href: '/deals' } },
  ];
  return (
    <TeamShell active="today">
      <Head name="Bilal" extra={<LinkBtn href="#/leads" variant="secondary">+ Lead</LinkBtn>} />
      <Brief
        meta="Written by AI at 07:30 from your leads and deals"
        lines={[
          'Reply first to Zaitoon Foods. A catering app lead, PKR 1,400,000, came in 25 min ago with a score of 82. Leads answered within an hour close twice as often here.',
          discount === 'pending' ? 'Your 18% discount for Desert Rose is still with Ayesha. Layla expects an answer this week; the quote stays locked until Ayesha decides.' : discount === 'approved' ? `Ayesha approved ${pct}% for Desert Rose. Send Layla the quote today.` : 'Your Desert Rose discount request is closed. The quote is at 15%.',
          'Follow up on Indus Textiles after yesterday’s discovery call: they asked for a proposal by Friday.',
        ]}
      />
      <Grid
        main={<TodoList items={items} filters={['All', 'Leads', 'Follow-ups', 'Approvals']} baseDone={3} total={9} />}
        side={
          <>
            <Side title="My month" action={<a className="tw-link" href="#/dashboard">Dashboard</a>}>
              <Progress value={54} warnAt={null} label="Won" valueText="PKR 1.08M of 2.0M target" aria-label="54% of monthly target won" />
              <Facts rows={[['Open pipeline', 'PKR 7.92M · 5 deals'], ['Lead reply time, 30 days', '52 min'], ['Quotes waiting on clients', <a key="q" href="#/quotes">2</a>]]} />
            </Side>
            <Meetings list={[['12:30', 'Shifa Physio: intro call', 'Booked through your link · 20 min'], ['Fri', 'Desert Rose: brand refresh', '11:00 (10:00 in Dubai) · with Ayesha']]} />
            <Side title="Your clients' invoices">
              <Facts rows={[['INV-0147 · Desert Rose', 'Due 6 Dec · AED 12,600'], ['INV-0128 · Zaitoon Foods', <span key="z" className="tw-danger">21 days late · PKR 313,200</span>]]} />
              <p className="tw-small">Read only. Nadia (Finance) sends and records invoices.</p>
            </Side>
          </>
        }
      />
    </TeamShell>
  );
}

function Timer() {
  const { get, put } = useTeam();
  const toast = useToast();
  const state = get<string>('timer', 'running');
  const [secs, setSecs] = useState(1 * 3600 + 12 * 60 + 40);
  useEffect(() => {
    if (state !== 'running') return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [state]);
  const hms = [Math.floor(secs / 3600), Math.floor((secs % 3600) / 60), secs % 60].map((n) => String(n).padStart(2, '0')).join(':');
  if (state === 'saved') return <Side title="Timer"><p className="tw-small">1 h 12 min saved to Homepage hero options. <button type="button" className="tw-linkbtn" onClick={() => put('timer', 'running')}>Start again</button></p></Side>;
  return (
    <Side title={state === 'running' ? 'Timer running' : 'Timer paused'}>
      <div className="tw-timer"><div><strong>Homepage hero options</strong><small>Crescent Clinics website</small></div><span>{hms}</span></div>
      <div className="tw-item__actions">
        <Button size="sm" onClick={() => put('timer', state === 'running' ? 'paused' : 'running')}>{state === 'running' ? 'Pause' : 'Resume'}</Button>
        <Button size="sm" variant="primary" onClick={() => { put('timer', 'saved'); toast.success('Time saved · 1 h 12 min on Homepage hero options'); }}>Stop and save</Button>
      </div>
    </Side>
  );
}

function TodayMember() {
  const { put } = useTeam();
  const items: Item[] = [
    { id: 'mockups', cat: 'Tasks', kind: 'Overdue task', chips: [{ label: '3 days late', tone: 'danger' }], title: 'Final homepage mockups (Design milestone)', detail: 'Crescent Clinics website · milestone was due 28 Nov · 10.5 of 12 h logged', primary: { label: 'Open task', href: '/my-work' }, second: { label: 'Start timer', onClick: () => put('timer', 'running') } },
    { id: 'about', cat: 'Feedback', kind: 'Client feedback', chips: [{ label: 'New · 08:12', tone: 'info' }], title: 'Dr. Sana Mir asked for changes on About page v2', detail: 'Crescent Clinics website · deliverable sent for approval on 27 Nov', quote: 'Please use the photo of our F-8 branch at the top, and only list the 4 senior doctors. The rest can go on a separate Team page.', quoteBy: 'Dr. Sana Mir, in the portal', draftTo: 'AI summary · 2 changes', draftLines: ['1. Swap the hero photo for the F-8 branch photo.', '2. Show only the 4 senior doctors; move the others to a new Team page (check with Sara, this may be extra scope).'], primary: { label: 'Add as checklist', done: '2 checklist items added to About page v2' }, second: { label: 'Reply', href: '/projects' } },
    { id: 'icons', cat: 'Feedback', kind: 'Changes requested', chips: [{ label: 'From Sara', tone: 'warning' }], title: 'Icon set for the patient app', detail: 'Al Noor patient app · due 30 Nov · sent back yesterday 18:05', quote: 'Make the tooth icon simpler, with a 2 px stroke like the rest. Everything else is approved.', quoteBy: 'Sara Javed', primary: { label: 'Open task', href: '/my-work' }, second: { label: 'Start timer', onClick: () => put('timer', 'running') } },
    { id: 'buttons', cat: 'Reviews', kind: 'Review request', chips: [{ label: 'Asked 08:40', tone: 'neutral' }], title: 'Usman asked you to check button states for the Zaitoon app', detail: 'Zaitoon Foods ordering app · 6 screens in Files · he needs it before tomorrow 12:00', primary: { label: 'Open files', href: '/projects' }, second: { label: 'Comment', done: 'Comment sent to Usman' } },
    { id: 'mention', cat: 'Tasks', kind: 'Mention', chips: [{ label: '09:42', tone: 'neutral' }], title: 'Sara: "@Hamza can you show 2 hero options at 16:30?"', detail: 'Crescent Clinics website · comment on Homepage hero options', primary: { label: 'Reply', done: 'Reply sent to Sara' } },
    { id: 'urdu', cat: 'Tasks', kind: 'Blocked', chips: [{ label: 'Waiting on client', tone: 'danger' }], title: 'Urdu layouts for 6 pages', detail: 'Starts when Crescent Clinics approves the change request "Urdu version of 6 pages" (+6 days). Sara will tell you.', primary: { label: 'Open task', href: '/my-work' } },
  ];
  return (
    <TeamShell active="today">
      <Head name="Hamza" extra={<LinkBtn href="#/my-work">All my tasks</LinkBtn>} />
      <Brief
        meta="Written by AI at 07:30 from your projects and tasks"
        lines={[
          '2 tasks are late: the Crescent Clinics homepage mockups (Design milestone, 3 days) and the Al Noor icon set, which Sara sent back with one change.',
          'Dr. Sana Mir left 2 changes on About page v2 in the portal. A summary is below.',
          'You have 46 h planned against 40 h this week. Sara knows; the Urdu pages stay blocked until the client approves the change request.',
        ]}
      />
      <Grid
        main={<TodoList items={items} filters={['All', 'Tasks', 'Feedback', 'Reviews']} baseDone={1} total={7} />}
        side={
          <>
            <Timer />
            <Side title="My hours this week">
              <Progress value={115} label="Planned" valueText="46 h of 40 h · over" aria-label="Planned 115% of capacity" />
              <Facts rows={[['Logged', '21 h 10 min'], ['In review with Sara', <a key="r" href="#/my-work">1 task</a>]]} />
            </Side>
            <Meetings list={[['16:30', 'Homepage check-in with Sara', 'Office · 20 min'], ['Wed', 'Design review: Crescent homepage', '16:00 · Sara, you']]} />
          </>
        }
      />
    </TeamShell>
  );
}

function TodayFinance() {
  const { get, put, go } = useTeam();
  const toast = useToast();
  const { done, finish } = useDone();
  const sent = get<string[]>('drafts.sent', []);
  const expense = get<string>('expense.photos', 'open');
  const transfers = [
    { key: 'pay.zaitoon', client: 'Zaitoon Foods', amount: 'PKR 56,800', inv: 'INV-0139', detail: '9 days overdue · Raast 30 Nov 18:42 · purpose "INV-0139"', file: 'raast-receipt.jpg', note: 'Reminders paused while you check', chip: { label: 'Amount matches', tone: 'success' as Tone } },
    { key: 'pay.kohsar', client: 'Kohsar Realty', amount: 'PKR 52,200', inv: 'INV-0146', detail: 'invoice PKR 58,000 · bank transfer 1 Dec 09:58 to Meezan', file: 'wht-certificate-nov.pdf', note: '10% withholding tax deducted, certificate attached', chip: { label: 'PKR 5,800 short', tone: 'warning' as Tone } },
  ];
  const openTransfers = transfers.filter((t) => get(t.key, 'open') === 'open');
  const drafts = [
    { client: 'Al Noor Dental', what: 'Patient app: milestone 3, time and expenses', total: 'PKR 283,080', warn: 'Tax rate missing on one line · client already owes PKR 240,000 (INV-0142)' },
    { client: 'Jinnah Academy', what: 'Admissions portal: milestone 3, approved 30 Nov', total: 'PKR 184,904', warn: '' },
    { client: 'Zaitoon Foods', what: 'Change request: loyalty points, approved by Kamran', total: 'PKR 139,200', warn: '' },
  ];
  const openDrafts = drafts.filter((d) => !sent.includes(d.client));
  const overdue: Item[] = [
    { id: 'INV-0128', kind: 'INV-0128', chips: [{ label: '21 days late', tone: 'danger' }], title: 'Zaitoon Foods · PKR 313,200', detail: 'Packaging design, final 50% · 5 reminders sent · Ayesha told at +14 on 24 Nov · next +30 on 10 Dec', primary: { label: 'Draft a call note', variant: 'ai', done: 'Call note drafted for Kamran Sheikh' } },
    { id: 'INV-0142', kind: 'INV-0142', chips: [{ label: '7 days late', tone: 'danger' }], title: 'Al Noor Dental · PKR 240,000', detail: '3 reminders sent, +7 today · opened today · next +14 on 8 Dec', primary: { label: 'Send reminder now', variant: 'secondary', done: 'Reminder sent to Dr. Imran Shah' } },
    { id: 'INV-0139', kind: 'INV-0139', chips: [{ label: '9 days late', tone: 'warning' }], title: 'Zaitoon Foods · PKR 56,800', detail: 'Hosting and support, Oct and Nov · Raast payment claimed 30 Nov · reminders paused', primary: { label: 'Confirm payment', variant: 'secondary', onClick: () => put('pay.zaitoon', 'confirmed'), done: 'Payment confirmed · INV-0139 paid, receipt sent' }, settled: get<string>('pay.zaitoon', 'open') !== 'open' },
  ];
  const openOverdue = overdue.filter((o) => !o.settled && !done.includes(o.id));
  const acted = (2 - openTransfers.length) + (3 - openDrafts.length) + (expense === 'open' ? 0 : 1) + done.length + overdue.filter((o) => o.settled).length;
  const checksDone = 4 + (openTransfers.length === 0 ? 1 : 0) + (expense === 'approved' ? 1 : 0);
  const decide = (key: string, v: string, msg: string) => { put(key, v); toast.undo(msg, () => put(key, 'open')); };
  const sendDrafts = (names: string[]) => { put('drafts.sent', [...sent, ...names]); toast.undo(`${names.length === 1 ? 'Invoice' : `${names.length} invoices`} sent on WhatsApp and email`, () => put('drafts.sent', sent)); };
  return (
    <TeamShell active="today">
      <Head name="Nadia" extra={<><LinkBtn href="#/invoices">+ Invoice</LinkBtn><Button variant="primary" onClick={() => go('/invoices')}>Record payment</Button></>} />
      <Brief
        meta="Written by AI at 07:30 from invoices, payments and expenses"
        lines={[
          '2 payments to confirm: Zaitoon Foods PKR 56,800 by Raast matches INV-0139. Kohsar Realty sent PKR 52,200 for INV-0146, PKR 5,800 short, with a withholding tax certificate.',
          "3 invoice drafts are ready: PKR 607,184 in total. Al Noor's draft has a line with no tax rate, and it goes out while INV-0142 is still 7 days late.",
          'Zaitoon Foods is 21 days late on INV-0128 (PKR 313,200). Ayesha was told at +14 days on 24 Nov; the next reminder is at +30 on 10 Dec.',
          'November is not locked yet: 4 checks left before you can lock it.',
        ]}
      />
      <Grid
        main={
          <>
            <Side title={`Payments to confirm · ${openTransfers.length}`}>
              <p className="tw-small">Check your Meezan Bank statement or Raast app, then confirm</p>
              {openTransfers.length ? (
                <ul className="tw-items">
                  {openTransfers.map((t) => (
                    <li key={t.key} className="tw-item">
                      <div className="tw-row"><strong>{t.client} · {t.amount}</strong><Badge size="dense" tone={t.chip.tone}>{t.chip.label}</Badge></div>
                      <span className="tw-item__detail">{t.inv} · {t.detail} · <a href="#/invoices">{t.file}</a></span>
                      <span className="tw-small">{t.note}</span>
                      <div className="tw-item__actions">
                        <Button size="sm" variant="primary" onClick={() => decide(t.key, 'confirmed', `Payment confirmed · ${t.inv} ${t.key === 'pay.kohsar' ? 'paid with PKR 5,800 withholding tax recorded' : 'paid'}, receipt sent`)}>Confirm received</Button>
                        <Button size="sm" onClick={() => decide(t.key, 'not-received', `Marked not received · ${t.client} is asked for proof and reminders start again`)}>Not received</Button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p className="tw-empty">All payment claims are checked.</p>}
            </Side>
            <Side title={`Invoice drafts to review · ${openDrafts.length}`} action={openDrafts.filter((d) => !d.warn).length > 0 ? <Button size="sm" onClick={() => sendDrafts(openDrafts.filter((d) => !d.warn).map((d) => d.client))}>Approve the {openDrafts.filter((d) => !d.warn).length} ready drafts</Button> : undefined}>
              {openDrafts.length ? (
                <ul className="tw-items">
                  {openDrafts.map((d) => (
                    <li key={d.client} className="tw-item">
                      <div className="tw-row"><span><Badge size="dense">Draft</Badge> <strong>{d.client}</strong></span><strong>{d.total}</strong></div>
                      <span className="tw-item__detail">{d.what}</span>
                      {d.warn && <span className="tw-warn">{d.warn}</span>}
                      <div className="tw-item__actions">
                        <Button size="sm" variant="primary" onClick={() => sendDrafts([d.client])}>Approve and send</Button>
                        <LinkBtn href="#/invoices">Edit</LinkBtn>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p className="tw-empty">No drafts waiting.</p>}
            </Side>
            <Side title="Overdue · 3 · PKR 610,000" action={<a className="tw-link" href="#/receivables">Open receivables</a>}>
              <ul className="tw-items">{openOverdue.map((o, i) => <ItemCard key={o.id} it={o} onDone={finish} lead={i === 0} />)}</ul>
            </Side>
            <Side title={`Expense claims to approve · ${expense === 'open' ? 1 : 0}`}>
              {expense === 'open' ? (
                <div className="tw-item">
                  <div className="tw-row"><strong>Stock photos for the Crescent Clinics website</strong><strong>PKR 18,500</strong></div>
                  <span className="tw-item__detail">Hamza Ali · billable · receipt attached · 30 Nov</span>
                  <div className="tw-item__actions">
                    <Button size="sm" variant="primary" onClick={() => decide('expense.photos', 'approved', 'Expense approved · PKR 18,500 added to the next Crescent Clinics invoice')}>Approve</Button>
                    <Button size="sm" onClick={() => decide('expense.photos', 'rejected', 'Expense rejected · Hamza is told why')}>Reject</Button>
                  </div>
                </div>
              ) : <p className="tw-empty">Stock photos claim {expense}.</p>}
            </Side>
          </>
        }
        side={
          <>
            <Side title="Money this week" action={<a className="tw-link" href="#/dashboard">Money dashboard</a>}>
              <Progress value={75} warnAt={null} label="Collected" valueText="PKR 1.2M of 1.6M due" aria-label="75% of this week's due amount collected" />
              <Facts rows={[['Outstanding', 'PKR 2.31M · 13 invoices + AED 12,600'], ['Due in next 7 days', 'PKR 522,000 · 3 + AED 12,600']]} />
            </Side>
            <Side title="Done today"><DoneBar done={Math.min(11, 2 + acted)} total={11} /></Side>
            <Side title="November close">
              <Progress value={Math.round((checksDone / 8) * 100)} warnAt={null} label={`${checksDone} of 8 checks done`} valueText="" aria-label={`${checksDone} of 8 checks done`} />
              <p className="tw-small">Left: {[openTransfers.length && `confirm ${openTransfers.length} payment claim${openTransfers.length > 1 ? 's' : ''}`, expense === 'open' && 'approve 1 expense', openDrafts.length && `review ${openDrafts.length} drafts`, 'check sales tax summary'].filter(Boolean).join(', ')} · <a href="#/reports">Open month close</a></p>
            </Side>
          </>
        }
      />
    </TeamShell>
  );
}

function TodaySupport() {
  const { get } = useTeam();
  const { done, finish } = useDone();
  const toast = useToast();
  const tickets = [
    { no: 'T-0321', priority: 'Urgent', client: 'Al Noor Dental · Dr. Imran Shah', title: 'Appointment reminders are not reaching patients', detail: 'Opened 10:00 by WhatsApp · Al Noor patient app · 14 patients missed reminders this morning', slaKind: 'First reply', slaText: '40 min left', pct: 33, risk: true, channel: 'WhatsApp to Dr. Imran Shah', draft: 'Assalam o Alaikum Dr. Imran, thank you for telling us. We can see that reminders stopped at 06:00 today and our developer is looking at it now. I will update you by 12:00. Until then, the front desk can see today’s list in the app under Appointments.' },
    { no: 'T-0318', priority: 'High', client: 'Zaitoon Foods · Kamran Sheikh', title: 'Checkout page shows an error', detail: 'Opened 27 Nov · Zaitoon Foods ordering app · last client message Sun 29 Nov', slaKind: 'Resolve', slaText: '75% used · 18 h left', pct: 75, risk: true, noteBy: 'Usman Tariq, 30 Nov 23:10', note: 'Payment gateway changed its callback URL. Fix is ready, going live today at 14:00.', channel: 'Email to Kamran Sheikh', draft: 'Dear Kamran sahib, we found the cause of the checkout error: the payment provider changed a setting on their side. The fix goes live today at 14:00 and I will confirm once we have tested a real order.' },
    { no: 'T-0322', priority: 'Normal', client: 'Crescent Clinics · Ali Raza', title: 'Change clinic timings on the contact page', detail: 'Opened 08:55 in the portal · Crescent Clinics website', slaKind: 'First reply', slaText: '2 h 35 min left', pct: 35, risk: false, channel: 'Portal reply to Ali Raza', draft: 'Hello Ali, thanks. We will update the timings for both branches today. Could you confirm that Friday is 09:00 to 12:30 and 14:30 to 20:00?' },
  ].filter((t) => !done.includes(t.no) && !(t.no === 'T-0318' && get<string>('ticket.checkout', 'open') === 'resolved'));
  const prTone: Record<string, Tone> = { Urgent: 'danger', High: 'warning', Normal: 'neutral' };
  return (
    <TeamShell active="today">
      <Head name="Hina" date="Tuesday, 1 December · 10:20" extra={<><LinkBtn href="#/tickets">All tickets</LinkBtn><Button variant="primary" onClick={() => toast.info('New ticket for a client: pick the client, channel and priority.')}>+ Ticket for a client</Button></>} />
      <Brief
        meta="Written by AI at 07:30, updated 10:15 · from tickets you can see"
        lines={[
          'Answer Al Noor Dental first. T-0321 is urgent and the first reply is due by 11:00, 40 min from now. A reply is drafted.',
          'T-0318, Zaitoon checkout error, has used 75% of its SLA. Usman found the cause last night; the client has not heard from us since Sunday.',
          '3 replies are drafted and waiting for you to check. One billing ticket was passed to Nadia.',
        ]}
      />
      <Grid
        main={
          <section className="tw-card">
            <div className="tw-card__head"><h2>Tickets that need you · sorted by SLA left</h2></div>
            <p className="tw-small">First reply 4 working h (urgent 1 h) · resolve 3 working days</p>
            <ul className="tw-items">
              {tickets.map((t) => (
                <li key={t.no} className="tw-item">
                  <div className="tw-item__chips"><a href="#/tickets" className="tw-link">{t.no}</a><Badge size="dense" tone={prTone[t.priority]}>{t.priority}</Badge><span className="tw-small">{t.client}</span></div>
                  <strong className="tw-item__title">{t.title}</strong>
                  <span className="tw-item__detail">{t.detail}</span>
                  <Progress value={t.pct} tone={t.risk ? 'warning' : 'normal'} label={t.slaKind} valueText={t.slaText} aria-label={`${t.slaKind} SLA: ${t.slaText}`} />
                  {t.note && <div className="tw-waiting"><b>Internal note · {t.noteBy}</b>{t.note}</div>}
                  <div className="tw-draft"><AIEyebrow>AI draft reply · {t.channel}</AIEyebrow><p>{t.draft}</p></div>
                  <div className="tw-item__actions">
                    <Button size="sm" variant="primary" onClick={() => finish(t.no, `Reply sent · ${t.channel}`)}>Send reply</Button>
                    <Button size="sm" onClick={() => toast.info('Edit the reply, then send.')}>Edit</Button>
                    <LinkBtn href="#/tickets">Open ticket</LinkBtn>
                    <Button size="sm" variant="ghost" onClick={() => finish(t.no, `Snoozed: ${t.no}`)}>Snooze</Button>
                    <Button size="sm" variant="ghost" onClick={() => finish(t.no, `Dismissed: ${t.no}`)}>Dismiss</Button>
                  </div>
                </li>
              ))}
              <li className="tw-item tw-item--ro">
                <div className="tw-item__chips"><span className="tw-link">T-0319</span><Badge size="dense">Normal</Badge><span className="tw-small">Desert Rose Interiors · Layla Haddad</span></div>
                <strong className="tw-item__title">Invoice shows the wrong company address</strong>
                <span className="tw-item__detail">Billing question: passed to Nadia Iqbal (Finance). You can still see the conversation, not the invoice. <button type="button" className="tw-linkbtn" onClick={() => toast.success('Following T-0319')}>Follow ticket</button></span>
              </li>
            </ul>
          </section>
        }
        side={
          <>
            <Side title="My queue">
              <Facts rows={[[<a key="a" href="#/tickets">Need a reply</a>, String(tickets.length)], [<a key="b" href="#/tickets">Open, mine</a>, '9'], [<a key="c" href="#/tickets">Waiting on client</a>, '4'], [<a key="d" href="#/tickets">Resolved this week</a>, '11']]} />
              <Facts rows={[['First reply, median this week', '1 h 05 min'], ['Client rating, 30 days', '4.6 of 5'], ['Closing on their own this week', '2 resolved tickets']]} />
            </Side>
            <Side title="Done today">
              <DoneBar done={Math.min(6, 2 + done.length)} total={6} />
              <ul className="tw-donelist"><li>T-0316 · Al Noor Dental: login reset link sent</li><li>T-0312 · Margalla Properties: domain renewal question answered</li></ul>
            </Side>
            <Meetings list={[['13:00', 'Zaitoon checkout fix: hand-over', 'With Usman · 15 min']]} />
          </>
        }
      />
    </TeamShell>
  );
}

function Today() {
  const { role } = useTeam();
  switch (role) {
    case 'admin': return <TodayOwner admin />;
    case 'manager': return <TodayManager />;
    case 'sales': return <TodaySales />;
    case 'member': return <TodayMember />;
    case 'finance': return <TodayFinance />;
    case 'support': return <TodaySupport />;
    default: return <TodayOwner />;
  }
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                            */
/* ------------------------------------------------------------------ */

type Tile = React.ComponentProps<typeof KpiTile>;

function Tiles({ tiles }: { tiles: Tile[] }) {
  return <div className="tw-tiles">{tiles.map((t) => <KpiTile key={t.label} {...t} />)}</div>;
}

function Period({ options }: { options: string[] }) {
  const [v, setV] = useState(options[0]);
  return <div className="tw-period"><Select aria-label="Period" value={v} onValueChange={setV} options={options.map((o) => ({ value: o, label: o }))} /></div>;
}

/** Vertical bars. Last bar lighter (month to date). */
function Bars({ data, max, target, unit = 'M', label }: { data: Array<[string, number, number?]>; max: number; target?: number; unit?: string; label: string }) {
  return (
    <div className="tw-bars" role="img" aria-label={label}>
      {target != null && <div className="tw-bars__target" style={{ bottom: `${(target / max) * 100}%` }}><span>Target {target.toFixed(1)}{unit}</span></div>}
      {data.map(([m, v, e], i) => (
        <div key={m} className="tw-bars__col" title={`${m}: PKR ${v.toFixed(2)}${unit}`}>
          <div className="tw-bars__pair">
            <div className={i === data.length - 1 ? 'tw-bars__bar tw-bars__bar--now' : 'tw-bars__bar'} style={{ height: `${(v / max) * 100}%` }}><span>{unit === 'M' ? (Number.isInteger(Math.round(v * 100) / 10) ? v.toFixed(1) : v.toFixed(2)) : v}{unit}</span></div>
            {e != null && <div className="tw-bars__bar tw-bars__bar--alt" style={{ height: `${(e / max) * 100}%` }} />}
          </div>
          <small>{m}</small>
        </div>
      ))}
    </div>
  );
}

/** Horizontal bar rows. */
function HBars({ rows }: { rows: Array<{ name: React.ReactNode; value: React.ReactNode; pct: number; tone?: 'warn' | 'danger' | 'ok'; tick?: number }> }) {
  return (
    <ul className="tw-hbars">
      {rows.map((r, i) => (
        <li key={i}>
          <div className="tw-row"><span>{r.name}</span><span className={r.tone === 'danger' ? 'tw-danger' : r.tone === 'warn' ? 'tw-warntext' : ''}>{r.value}</span></div>
          <div className="tw-hbars__track"><div className={`tw-hbars__fill tw-hbars__fill--${r.tone ?? 'ok'}`} style={{ width: `${Math.min(100, r.pct)}%` }} />{r.tick != null && <i style={{ left: `${r.tick}%` }} />}</div>
        </li>
      ))}
    </ul>
  );
}

const util = (pct: number) => ({ pct: Math.round((pct / 120) * 100), tone: (pct > 100 ? 'danger' : pct >= 85 ? 'warn' : 'ok') as 'danger' | 'warn' | 'ok', tick: Math.round((100 / 120) * 100) });

function DashOwner() {
  return (
    <TeamShell active="dashboard">
      <PageHeader title="Dashboard" description="Whole business · all teams · updated 4 min ago" actions={<><Period options={['This month', 'Last month', 'This quarter']} /><Period options={['All teams', 'Design', 'Development']} /></>} />
      <Tiles tiles={[
        { label: 'Revenue this month', value: 'PKR 4.82M', note: 'Invoices issued before tax', progress: 80, progressText: '80% of PKR 6.0M target', progressRight: 'PKR 1.18M to go', href: '#/reports' },
        { label: 'Cash collected', value: 'PKR 3.95M', delta: '12%', up: true, good: true, note: 'vs November · PKR 3.53M', spark: [2.9, 3.2, 3.0, 3.6, 3.5, 3.95], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/receivables' },
        { label: 'Outstanding', value: 'PKR 2.31M', delta: '8%', up: false, good: true, note: '14 invoices · 2 due this week', spark: [2.1, 2.4, 2.2, 2.6, 2.5, 2.31], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/invoices' },
        { label: 'Overdue', value: 'PKR 610K', pill: 'Needs attention', tone: 'danger', delta: '9%', up: true, good: false, note: '3 invoices · oldest 21 days (Zaitoon Foods)', spark: [380, 450, 520, 600, 560, 610], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/receivables' },
        { label: 'Weighted pipeline', value: 'PKR 9.4M', delta: '6%', up: true, good: true, note: '18 open deals · PKR 21.6M before weighting', spark: [7.1, 7.8, 8.2, 8.0, 8.9, 9.4], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/deals' },
        { label: 'Profit margin, this month', value: '31%', delta: '2 pts', up: true, good: true, note: 'PKR 1.49M profit on PKR 4.82M · Owner, Admin, Finance only', spark: [26, 28, 27, 30, 29, 31], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/reports' },
      ]} />
      <Grid
        main={
          <>
            <Side title="Revenue vs expenses, last 12 months, PKR" action={<a className="tw-link" href="#/reports">View as table</a>}>
              <p className="tw-small"><span className="tw-key tw-key--a" />Revenue (invoiced, before tax) <span className="tw-key tw-key--b" />Expenses and team cost · Dashed line: monthly target 6.0M</p>
              <Bars label="Revenue and expenses by month" max={7} target={6} data={[['Jan', 3.1, 2.3], ['Feb', 3.3, 2.4], ['Mar', 3.0, 2.3], ['Apr', 3.4, 2.4], ['May', 3.8, 2.6], ['Jun', 3.5, 2.5], ['Jul', 3.6, 2.5], ['Aug', 4.1, 2.8], ['Sep', 3.9, 2.7], ['Oct', 5.2, 3.4], ['Nov', 5.6, 3.7], ['Dec', 4.8, 3.3]]} />
              <p className="tw-small">December is month to date (lighter bar). Expenses ran at 69% of revenue over 12 months. PKR 1.18M more is needed to reach target; PKR 420,000 is ready to invoice now.</p>
            </Side>
            <Side title="Team utilisation this week" action={<a className="tw-link" href="#/workload">Open workload</a>}>
              <HBars rows={([['Hamza Ali', 115], ['Sara Javed', 92], ['Hina Raza', 78], ['Bilal Ahmed', 64], ['Usman Tariq', 48]] as Array<[string, number]>).map(([n, p]) => ({ name: n, value: `${p}%${p > 100 ? ' · over capacity' : ''}`, ...util(p) }))} />
              <p className="tw-small">Black tick = 100% of each person&apos;s weekly capacity. Bars show logged and planned hours.</p>
            </Side>
            <Side title="Pipeline by stage" action={<a className="tw-link" href="#/deals">Open pipeline</a>}>
              <HBars rows={([['New', 5, 2.4], ['Qualified', 6, 6.8], ['Proposal sent', 4, 7.6], ['Negotiation', 3, 4.8]] as Array<[string, number, number]>).map(([s, n, v]) => ({ name: `${s} · ${n} deals`, value: `PKR ${v.toFixed(1)}M`, pct: (v / 7.6) * 100 }))} />
              <p className="tw-small">Open deals, PKR before weighting · 18 deals · PKR 21.6M</p>
            </Side>
          </>
        }
        side={
          <>
            <Side title="Projects">
              <div className="tw-counts"><a href="#/projects"><b>7</b>On track</a><a href="#/projects"><b className="tw-warntext">2</b>At risk</a><a href="#/projects"><b className="tw-danger">1</b>Off track</a></div>
              <Facts rows={[[<a key="1" href="#/projects">Crescent Clinics website</a>, <Badge key="b" size="dense" tone="warning">At risk · 2 days late</Badge>], [<a key="2" href="#/projects">Zaitoon Foods ordering app</a>, <Badge key="c" size="dense" tone="danger">Off track · scope change</Badge>], [<a key="3" href="#/projects">Desert Rose social retainer</a>, <Badge key="d" size="dense" tone="warning">At risk · waiting on client</Badge>]]} />
            </Side>
            <Side title="Clients at risk · health under 50">
              <Facts rows={[[<span key="a"><a href="#/clients">Al Noor Dental</a><small className="tw-block">Invoice 7 days late · no reply to 2 messages</small></span>, <b key="v" className="tw-danger">42</b>], [<span key="b"><a href="#/clients">Zaitoon Foods</a><small className="tw-block">Project off track · 1 urgent ticket open</small></span>, <b key="w" className="tw-danger">48</b>], ['Active clients (90 days)', '23']]} />
            </Side>
            <Side title="Top 5 clients by revenue" action={<span className="tw-small">Last 12 months</span>}>
              <ol className="tw-rank">{[['Crescent Clinics', 'PKR 6.42M'], ['Al Noor Dental', 'PKR 4.96M'], ['Zaitoon Foods', 'PKR 3.88M'], ['Margalla Properties', 'PKR 3.10M'], ['Desert Rose Interiors', 'AED 168,000']].map(([n, v]) => <li key={n}><a href="#/clients">{n}</a><span>{v}</span></li>)}</ol>
              <p className="tw-small">Top 5 = 58% of revenue</p>
            </Side>
            <Side title="Overdue invoices · 3" action={<a className="tw-link" href="#/receivables">Receivables</a>}>
              <Facts rows={[[<a key="a" href="#/invoices">INV-0128 · Zaitoon Foods</a>, <span key="x" className="tw-danger">21 days late · PKR 313,200</span>], [<a key="b" href="#/invoices">INV-0142 · Al Noor Dental</a>, <span key="y" className="tw-danger">7 days late · PKR 240,000</span>], [<a key="c" href="#/invoices">INV-0139 · Kohsar Realty</a>, <span key="z" className="tw-warntext">3 days late · PKR 56,800</span>]]} />
            </Side>
          </>
        }
      />
    </TeamShell>
  );
}

function DashManager() {
  const projects: Array<[string, number, number, number, 'On track' | 'At risk' | 'Off track']> = [['Crescent Clinics website', 312, 520, 42, 'At risk'], ['Al Noor patient app', 610, 900, 70, 'On track'], ['Zaitoon Foods ordering app', 280, 400, 35, 'Off track'], ['Desert Rose social retainer (Dec)', 6, 40, 10, 'At risk']];
  const tone = { 'On track': 'success', 'At risk': 'warning', 'Off track': 'danger' } as const;
  return (
    <TeamShell active="dashboard">
      <PageHeader title="Dashboard" description="Design team and the 4 projects you manage · updated 4 min ago" actions={<Period options={['This week', 'This month', 'Last month']} />} />
      <p className="tw-small">Team: Design (yours) · <a href="#/today">Team view on Today</a></p>
      <Tiles tiles={[
        { label: 'Projects you manage', value: '4', pill: 'Needs attention', tone: 'warn', note: '2 at risk · 1 off track', progress: 25, progressText: '1 of 4 on track', progressRight: '25%', href: '#/projects' },
        { label: 'Overdue tasks', value: '5', delta: '2', up: true, good: false, note: '2 are Hamza’s · oldest 3 days', spark: [3, 2, 4, 3, 3, 5], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/my-work' },
        { label: 'Team utilisation', value: '104%', delta: '6 pts', up: true, good: false, note: 'Hamza 115% · you 92% · 100% = 40 h a week', spark: [84, 88, 90, 95, 98, 104], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/workload' },
        { label: 'Waiting on clients', value: '3', delta: '1', up: false, good: true, note: '1 change request · 2 approvals', spark: [2, 4, 3, 5, 4, 3], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/projects' },
        { label: 'Tasks to review', value: '2', note: 'Submitted by Hamza', progress: 75, progressText: '6 of 8 reviewed this week', progressRight: '2 left', href: '#/approvals' },
        { label: 'Team deals won this month', value: 'PKR 1.35M', delta: '2 deals', up: true, good: true, note: 'Open team pipeline PKR 960K · 1 deal quiet 9 days (limit 7)', spark: [0.4, 0.7, 0.54, 1.2, 0.96, 1.35], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/deals' },
      ]} />
      <Grid
        main={
          <>
            <Side title="Hours used of budget, by project" action={<a className="tw-link" href="#/reports">View as table</a>}>
              <p className="tw-small">Bar = hours logged as % of budgeted hours · black tick = % of work done</p>
              <HBars rows={projects.map(([n, u, b, d, s]) => ({ name: <span>{n} <Badge size="dense" tone={tone[s]}>{s}</Badge></span>, value: `${u} of ${b} h`, pct: Math.round((u / b) * 100), tick: d, tone: s === 'On track' ? 'ok' : s === 'At risk' ? 'warn' : 'danger' }))} />
            </Side>
            <Side title="Milestones, next 14 days">
              <Facts rows={[[<span key="1"><a href="#/projects">Store release</a><small className="tw-block">Al Noor patient app</small></span>, 'Wed 2 Dec'], [<span key="2"><a href="#/projects">Design (moved from 28 Nov)</a><small className="tw-block">Crescent Clinics website</small></span>, <span key="x" className="tw-warntext">Fri 4 Dec · was 2 days late</span>], [<span key="3"><a href="#/projects">New scope sign-off</a><small className="tw-block">Zaitoon Foods ordering app</small></span>, <span key="y" className="tw-danger">Fri 4 Dec · client</span>], [<span key="4"><a href="#/projects">Development starts</a><small className="tw-block">Crescent Clinics website</small></span>, 'Mon 7 Dec']]} />
            </Side>
            <Side title="Tickets past SLA on team clients · 2" action={<a className="tw-link" href="#/tickets">Open tickets</a>}>
              <Facts rows={[[<span key="1"><a href="#/tickets">T-0315 · Crescent Clinics: booking form sends no confirmation email</a><small className="tw-block">High · assigned to Hina Raza (Support) · opened 26 Nov</small></span>, <span key="a" className="tw-danger">Resolve SLA 112% · 4 h over</span>], [<span key="2"><a href="#/tickets">T-0309 · Desert Rose Interiors: Instagram scheduling stopped</a><small className="tw-block">Normal · assigned to Hamza Ali · waiting on our reply</small></span>, <span key="b" className="tw-warntext">First reply SLA 100% · told you once</span>]]} />
            </Side>
          </>
        }
        side={
          <>
            <Side title="Design team this week" action={<a className="tw-link" href="#/workload">Open workload</a>}>
              <HBars rows={[{ name: 'Hamza Ali', value: '115% · 46 of 40 h', ...util(115) }, { name: 'Sara Javed (you)', value: '92% · 37 of 40 h', ...util(92) }]} />
              <p className="tw-small">Black tick = 100% of weekly capacity (40 h).</p>
              <div className="tw-waiting"><b>Waiting for you</b>Task review: December Instagram grid (Hamza) · <a href="#/my-work">Review</a><br />Task review: Sitemap v2 (Hamza) · <a href="#/my-work">Review</a></div>
            </Side>
            <Side title="Clients and deals you own">
              <Facts rows={[[<span key="1"><a href="#/deals">Annual SEO retainer · Crescent Clinics</a><small className="tw-block">Proposal sent · no reply for 9 days</small></span>, <span key="a">PKR 960,000 <Badge size="dense" tone="warning">Quiet 9 days</Badge></span>], [<span key="2"><a href="#/projects">Change request · Urdu version of 6 pages</a><small className="tw-block">Crescent Clinics · +6 days · sent 27 Nov</small></span>, <span key="b">PKR 180,000 <Badge size="dense">Waiting for client</Badge></span>], [<span key="3"><a href="#/invoices">Invoices on your projects</a><small className="tw-block">Read only · 1 overdue (Al Noor, 7 days)</small></span>, 'PKR 530,000 + AED 12,600 due']]} />
              <p className="tw-small">Costs, margins and profit are not part of a Manager&apos;s dashboard. Budgets show in hours.</p>
            </Side>
          </>
        }
      />
    </TeamShell>
  );
}

function DashSales() {
  const deals = [
    { name: 'Brand refresh', client: 'Desert Rose Interiors', stage: 'Negotiation', value: 'AED 42,000', next: '18% discount waiting for Ayesha', warn: true },
    { name: 'ERP dashboard', client: 'Indus Textiles', stage: 'Qualified', value: 'PKR 2,200,000', next: 'Proposal by Fri 4 Dec' },
    { name: 'Catering ordering app', client: 'Zaitoon Foods', stage: 'New', value: 'PKR 1,400,000', next: 'Reply now · lead 25 min old', warn: true },
    { name: 'Clinic booking site', client: 'Shifa Physio', stage: 'New', value: 'PKR 650,000', next: 'Intro call today 12:30' },
    { name: 'Website refresh', client: 'Pak Solar Traders', stage: 'Proposal sent', value: 'PKR 480,000', next: 'Quote not opened in 6 days' },
  ];
  const { get } = useTeam();
  const discount = get<string>('discount', 'pending');
  return (
    <TeamShell active="dashboard">
      <PageHeader title="My sales" description="Your leads and deals only · team figures shown as averages · updated 4 min ago" actions={<Period options={['This month', 'Last month', 'This quarter']} />} />
      <Side title="December target">
        <Progress value={54} warnAt={null} label="PKR 1.08M of 2.0M won" valueText="54%" description="PKR 920,000 to go · 30 days left · Desert Rose (AED 42,000) would cover it · Pak Solar maintenance plan PKR 360,000 · Bayt Al Qahwa menu design AED 9,500" aria-label="54% of December target won" />
      </Side>
      <Tiles tiles={[
        { label: 'Open pipeline', value: 'PKR 7.92M', delta: '9%', up: true, good: true, note: '5 deals · weighted PKR 3.34M', spark: [5.1, 5.8, 6.4, 6.0, 7.3, 7.92], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/deals' },
        { label: 'Win rate, 90 days', value: '41%', delta: '3 pts', up: true, good: true, note: 'Team 38% · 7 won of 17', spark: [34, 36, 35, 38, 38, 41], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/reports' },
        { label: 'Lead reply time', value: '52 min', delta: '14 min', up: false, good: true, note: 'Target under 2 h · team 1 h 40 min', spark: [95, 88, 74, 70, 66, 52], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/leads' },
        { label: 'New leads this month', value: '9', note: '2 waiting for a reply', spark: [7, 10, 8, 12, 11, 9], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/leads' },
        { label: 'Quotes out', value: '2', note: '1 viewed · 1 not opened in 6 days', progress: 50, progressText: '1 of 2 viewed', progressRight: 'Pak Solar not opened', href: '#/quotes' },
        discount === 'approved'
          ? { label: 'Discount approved', value: 'AED 42,000', pill: 'Ready to send', tone: 'good', note: 'Desert Rose brand refresh · approved by Ayesha', href: '#/quotes' }
          : { label: 'Discount waiting', value: 'AED 42,000', pill: 'With Ayesha', tone: 'warn', note: 'Desert Rose brand refresh · 18% asked, limit 15%', href: '#/approvals/discount' },
      ]} />
      <Grid
        main={
          <>
            <Side title="Won by month, PKR">
              <p className="tw-small">Deals you won · dashed line is your 2.0M monthly target · AED at the rate on the day won</p>
              <Bars label="Won by month" max={3} target={2} data={[['Jul', 1.45], ['Aug', 2.3], ['Sep', 1.1], ['Oct', 2.65], ['Nov', 1.9], ['Dec', 1.08]]} />
              <p className="tw-small">December is month to date (lighter bar). You hit target in 2 of the last 5 months.</p>
            </Side>
            <Side title="My open deals">
              <div className="tw-table" role="table" aria-label="My open deals">
                <div role="row" className="tw-table__head"><span role="columnheader">Deal</span><span role="columnheader">Stage</span><span role="columnheader">Value</span><span role="columnheader">Next step</span></div>
                {deals.map((d) => (
                  <div role="row" key={d.name}><span role="cell"><a href="#/deals">{d.name}</a><small className="tw-block">{d.client}</small></span><span role="cell">{d.stage}</span><span role="cell">{d.value}</span><span role="cell" className={d.warn ? 'tw-warntext' : ''}>{d.next}</span></div>
                ))}
              </div>
            </Side>
          </>
        }
        side={
          <>
            <Side title="Open pipeline by stage, PKR">
              <p className="tw-small">5 deals · PKR 7.92M · click a stage to open it</p>
              <HBars rows={([['New', 2, 2.05], ['Qualified', 1, 2.2], ['Proposal sent', 1, 0.48], ['Negotiation', 1, 3.19]] as Array<[string, number, number]>).map(([s, n, v]) => ({ name: <a href="#/deals">{s} · {n} {n === 1 ? 'deal' : 'deals'}</a>, value: `PKR ${v.toFixed(2)}M`, pct: (v / 3.5) * 100 }))} />
              <p className="tw-small">Weighted by stage chance: PKR 3.34M</p>
            </Side>
            <Side title="Leads this month by source">
              <Facts rows={[['Source', 'Leads · Avg. reply'], ['Meta lead ads', '4 · 41 min'], ['Website form', '3 · 1 h 05 min'], ['WhatsApp', '1 · 12 min'], ['Referral', '1 · 2 h 10 min'], [<b key="a">All sources</b>, <b key="b">9 · 52 min</b>]]} />
              <p className="tw-small">Team average reply time: 1 h 40 min. Costs and margins are not shown for your role.</p>
            </Side>
          </>
        }
      />
    </TeamShell>
  );
}

function DashFinance() {
  const toast = useToast();
  const { get, put } = useTeam();
  const pays = [
    { key: 'pay.zaitoon', title: 'Zaitoon Foods · INV-0139', amount: 'PKR 56,800', sub: 'Raast 30 Nov · proof: raast-receipt.jpg · amount matches · 9 days overdue', primary: 'Confirm received' },
    { key: 'pay.kohsar', title: 'Kohsar Realty · INV-0146', amount: 'PKR 52,200', sub: 'Bank transfer 1 Dec · invoice PKR 58,000 · PKR 5,800 short, withholding tax certificate attached', primary: 'Review difference' },
  ].filter((p) => get(p.key, 'open') === 'open');
  const checks: Array<[string, boolean, string?]> = [
    ['Invoices raised for delivered milestones', true], ['Retainer invoices sent', true], ['Bank charges recorded', true], ['AED payments converted at the received rate', true],
    ['Payment claims confirmed', pays.length === 0, pays.length ? `${pays.length} waiting · confirm now` : undefined],
    ['Expense claims approved', get<string>('expense.photos', 'open') !== 'open', get<string>('expense.photos', 'open') === 'open' ? '1 waiting · Hamza, PKR 18,500' : undefined],
    ['Receipts attached to all expenses', false, '1 missing · Usman, AWS hosting'], ['Sales tax summary checked', false, '16% charged: PKR 612,480'],
  ];
  const n = checks.filter((c) => c[1]).length;
  return (
    <TeamShell active="dashboard">
      <PageHeader title="Money" description="All clients · PKR, with AED converted at today's rate (1 AED = PKR 76.00) · updated 4 min ago" actions={<><Period options={['This month', 'Last month', 'This quarter']} /><Button onClick={() => toast.success('Export for accountant: November, CSV and PDF, sent to your email.')}>Export for accountant</Button></>} />
      <Tiles tiles={[
        { label: 'Cash collected', value: 'PKR 3.95M', delta: '12%', up: true, good: true, note: 'vs November · PKR 3.53M', spark: [2.9, 3.2, 3.0, 3.6, 3.5, 3.95], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/receivables' },
        { label: 'Outstanding', value: 'PKR 2.31M', delta: '8%', up: false, good: true, note: '13 invoices + AED 12,600', spark: [2.1, 2.4, 2.2, 2.6, 2.5, 2.31], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/receivables' },
        { label: 'Overdue', value: 'PKR 610K', pill: 'Needs attention', tone: 'danger', delta: '9%', up: true, good: false, note: '3 invoices · oldest 21 days (Zaitoon Foods)', spark: [380, 450, 520, 600, 560, 610], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/receivables' },
        { label: 'Invoiced this month', value: 'PKR 4.82M', delta: '9%', up: true, good: true, note: '11 invoices + AED 12,600 · 2 payments to confirm', spark: [3.6, 4.1, 3.9, 5.2, 5.6, 4.82], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/invoices' },
        { label: 'Expenses this month', value: 'PKR 486K', note: '1 claim waiting · November PKR 386K', spark: [412, 455, 431, 470, 386, 486], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/expenses' },
        { label: 'Gross margin', value: '46%', delta: '2 pts', up: true, good: true, note: 'Target 40% · Owner, Admin, Finance only', spark: [41, 43, 40, 44, 44, 46], sparkFrom: 'Jul', sparkTo: 'Dec', href: '#/reports' },
      ]} />
      <Grid
        main={
          <>
            <Side title="Receivables ageing, PKR" action={<a className="tw-link" href="#/receivables">Open receivables</a>}>
              <p className="tw-small">PKR 2.31M outstanding incl. tax · 13 invoices, plus AED 12,600 not in this chart · click a row for its invoices</p>
              <HBars rows={([['Not due yet', '10 invoices', 1.7, false], ['1–7 days late', '1 invoice', 0.24, true], ['8–14 days late', '1 invoice', 0.0568, true], ['15–30 days late', '1 invoice', 0.3132, true], ['Over 30 days', 'None', 0, true]] as Array<[string, string, number, boolean]>).map(([nm, sub, v, late]) => ({ name: <a href="#/receivables">{nm} <small>· {sub}</small></a>, value: v ? `PKR ${Math.round(v * 1e6).toLocaleString('en-US')}${late ? ' overdue' : ''}` : 'PKR 0', pct: (v / 2) * 100, tone: late ? 'warn' : 'ok' }))} />
              <p className="tw-small">Overdue buckets are drawn in amber and labelled. Overdue total PKR 610,000, oldest 21 days (Zaitoon Foods).</p>
            </Side>
            <Side title="Cash collected by week, PKR">
              <p className="tw-small">All payment methods, after confirmation · last 8 weeks</p>
              <Bars label="Cash collected by week" max={1.5} data={[['12 Oct', 0.62], ['19 Oct', 0.88], ['26 Oct', 1.1], ['2 Nov', 0.74], ['9 Nov', 0.95], ['16 Nov', 1.02], ['23 Nov', 0.81], ['30 Nov', 1.2]]} />
              <p className="tw-small">This week PKR 1.2M of PKR 1.6M due. Highest week in the last 8.</p>
            </Side>
            <Side title="Project margins, this month" action={<span className="tw-small">Visible to Owner, Admin and Finance only</span>}>
              <div className="tw-table" role="table" aria-label="Project margins">
                <div role="row" className="tw-table__head"><span role="columnheader">Project</span><span role="columnheader">Invoiced</span><span role="columnheader">Costs</span><span role="columnheader">Margin</span></div>
                {[['Al Noor patient app', 'PKR 1,180,000', 'PKR 590,000', '50%', 'On track', false], ['Crescent Clinics website', 'PKR 472,000', 'PKR 301,000', '36%', 'Below 40% target · Design milestone late', true], ['Zaitoon Foods ordering app', 'PKR 250,000', 'PKR 200,000', '20%', 'Off track · scope change not yet priced', true], ['Desert Rose social retainer', 'AED 4,200', 'AED 1,890', '55%', 'Retainer', false]].map(([p, i, c, m, note, low]) => (
                  <div role="row" key={String(p)}><span role="cell"><a href="#/projects">{p}</a><small className="tw-block">{note}</small></span><span role="cell">{i}</span><span role="cell">{c}</span><span role="cell" className={low ? 'tw-warntext' : 'tw-oktext'}>{m}</span></div>
                ))}
              </div>
            </Side>
          </>
        }
        side={
          <>
            <Side title={`Payments to confirm · ${pays.length}`}>
              {pays.length ? pays.map((p) => (
                <div key={p.key} className="tw-item">
                  <div className="tw-row"><strong>{p.title}</strong><strong>{p.amount}</strong></div>
                  <span className="tw-item__detail">{p.sub}</span>
                  <div className="tw-item__actions">
                    <Button size="sm" variant="primary" onClick={() => { put(p.key, 'confirmed'); toast.undo(`Payment confirmed · ${p.title}`, () => put(p.key, 'open')); }}>{p.primary}</Button>
                    <Button size="sm" onClick={() => { put(p.key, 'not-received'); toast.undo('Marked not received', () => put(p.key, 'open')); }}>Not received</Button>
                  </div>
                </div>
              )) : <p className="tw-empty">All payment claims are checked.</p>}
            </Side>
            <Side title="November close" action={<Badge size="dense" tone="warning">Open · {n} of 8 done</Badge>}>
              <ul className="tw-checks">{checks.map(([t, d, sub]) => <li key={t} className={d ? 'tw-checks--done' : ''}><span aria-hidden="true" /><div><strong>{t}</strong>{sub && <small className="tw-block">{sub}</small>}</div><em>{d ? 'Done' : 'To do'}</em></li>)}</ul>
              <Button disabled={n < 8} variant="primary">Lock November</Button>
              <p className="tw-small">Locking stops changes to November invoices, payments and expenses. Opens when all 8 checks are done. October: locked by you on 6 Nov · exported to Hamid and Co.</p>
            </Side>
            <Side title="Invoices due in the next 14 days · 5 · PKR 868,000 + AED 12,600" action={<a className="tw-link" href="#/invoices">All invoices</a>}>
              <Facts rows={[['INV-0147', 'Desert Rose Interiors', 'Due 6 Dec', 'AED 12,600'], ['INV-0151', 'Crescent Clinics', 'Due 7 Dec', 'PKR 180,000'], ['INV-0149', 'Margalla Properties', 'Due 9 Dec', 'PKR 296,000'], ['INV-0150', 'Indus Textiles', 'Due 12 Dec', 'PKR 220,000'], ['INV-0152', 'Shifa Physio', 'Due 15 Dec', 'PKR 172,000']].map(([no, c, w, a]) => [<span key={no}><a href="#/invoices">{no}</a><small className="tw-block">{c} · {w}</small></span>, a])} />
              <p className="tw-small">Reminders go at −3, 0, +3, +7, +14 and +30 days.</p>
            </Side>
            <Side title="Expenses by category, this month" action={<a className="tw-link" href="#/expenses">Expenses</a>}>
              <HBars rows={([['Software and subscriptions', 148], ['Freelancers', 120], ['Stock photos and fonts', 86], ['Travel', 72], ['Office and other', 60]] as Array<[string, number]>).map(([nm, v]) => ({ name: nm, value: `PKR ${v},000`, pct: (v / 148) * 100 }))} />
              <p className="tw-small">PKR 486,000 in total · 1 claim waiting for approval</p>
            </Side>
          </>
        }
      />
    </TeamShell>
  );
}

function Stat({ label, value, note, tone }: { label: string; value: string; note?: React.ReactNode; tone?: 'warn' | 'danger' }) {
  return <div className="tw-stat"><span>{label}</span><strong className={tone === 'danger' ? 'tw-danger' : tone === 'warn' ? 'tw-warntext' : ''}>{value}</strong>{note && <small>{note}</small>}</div>;
}

function DashMember() {
  return (
    <TeamShell active="dashboard">
      <PageHeader title="Dashboard" description="Your own work only · updated 2 min ago" actions={<Period options={['This week', 'This month']} />} />
      <div className="tw-stats">
        <Stat label="My tasks due today" value="2" note="Homepage hero options · Icon set fixes" />
        <Stat label="Overdue" value="1" tone="danger" note={<>Final homepage mockups · 3 days late <Badge size="dense" tone="danger">Needs you</Badge></>} />
        <Stat label="Hours logged this week" value="21 h 10 min" note={<Progress value={53} warnAt={null} description="Planned 46 of 40 h · 115%" aria-label="21 of 40 hours logged" />} />
        <Stat label="In review" value="1" note="Sent to Sara Javed yesterday" />
      </div>
      <Grid
        main={
          <>
            <Side title="Tasks by project" action={<a className="tw-link" href="#/my-work">My work</a>}>
              <HBars rows={[{ name: 'Crescent Clinics website', value: '6 open · 1 overdue', pct: 100, tone: 'warn' }, { name: 'Al Noor patient app', value: '3 open', pct: 50 }, { name: 'Zaitoon Foods ordering app', value: '2 open', pct: 33 }, { name: 'Desert Rose social retainer', value: '1 open', pct: 17 }]} />
              <p className="tw-small">Open tasks assigned to you</p>
            </Side>
            <Side title="Hours this week by day">
              <Bars label="Logged hours, Monday to Friday" max={12} unit=" h" data={[['Mon', 11.5], ['Tue', 9.7], ['Wed', 0], ['Thu', 0], ['Fri', 0]]} />
              <p className="tw-small">Logged hours, Monday to Friday · lighter bar is today so far</p>
            </Side>
          </>
        }
        side={
          <>
            <Side title="Upcoming deadlines">
              <Facts rows={[[<span key="1"><a href="#/my-work">Homepage hero options</a><small className="tw-block">Crescent Clinics website · show Sara at 16:30</small></span>, <b key="a" className="tw-warntext">Today</b>], [<span key="2"><a href="#/my-work">Icon set fixes</a><small className="tw-block">Al Noor patient app</small></span>, 'Wed 2 Dec'], [<span key="3"><a href="#/my-work">Button states review</a><small className="tw-block">Zaitoon Foods ordering app · for Usman</small></span>, 'Wed 12:00'], [<span key="4"><a href="#/projects">Design milestone</a><small className="tw-block">Crescent Clinics website · moved from 28 Nov</small></span>, 'Fri 4 Dec']]} />
            </Side>
            <Side title="Mentions">
              <Facts rows={[[<span key="1"><a href="#/projects">Sara: &quot;@Hamza can you show 2 hero options at 16:30?&quot;</a><small className="tw-block">Crescent Clinics website · Homepage hero options</small></span>, '09:42'], [<span key="2"><a href="#/projects">Usman: &quot;@Hamza the Urdu font file is in Files&quot;</a><small className="tw-block">Crescent Clinics website · Urdu layouts</small></span>, 'Yesterday']]} />
            </Side>
            <p className="tw-rule"><b>Rule</b>Member dashboard: only Hamza&apos;s own tasks, hours and mentions. No money, no leads or deals, no other people&apos;s numbers. Reports in the menu show his own time and tasks only.</p>
          </>
        }
      />
    </TeamShell>
  );
}

function DashSupport() {
  return (
    <TeamShell active="dashboard">
      <PageHeader title="Dashboard" description="Tickets you can see · all clients · updated 1 min ago" actions={<Period options={['This week', 'This month']} />} />
      <div className="tw-stats">
        <Stat label="Open tickets" value="14" note="9 yours · 5 with others" />
        <Stat label="Breaching SLA" value="2" tone="danger" note={<>T-0315 past resolve · T-0321 first reply in 40 min <Badge size="dense" tone="danger">Needs attention</Badge></>} />
        <Stat label="Average first response" value="1 h 05 min" note="This week · target 4 working h (urgent 1 h)" />
        <Stat label="Satisfaction" value="4.6 of 5" note="30 days · 23 ratings" />
      </div>
      <Grid
        main={
          <>
            <Side title="Tickets by priority">
              <HBars rows={[{ name: 'Urgent', value: '1', pct: 12, tone: 'danger' }, { name: 'High', value: '4', pct: 50, tone: 'warn' }, { name: 'Normal', value: '8', pct: 100 }, { name: 'Low', value: '1', pct: 12 }]} />
            </Side>
            <Side title="Tickets by client">
              <HBars rows={[{ name: 'Zaitoon Foods', value: '4 open', pct: 100 }, { name: 'Al Noor Dental', value: '3 open', pct: 75 }, { name: 'Crescent Clinics', value: '3 open', pct: 75 }, { name: 'Margalla Properties', value: '2 open', pct: 50 }, { name: 'Desert Rose Interiors', value: '2 open · 1 billing', pct: 50 }]} />
            </Side>
          </>
        }
        side={
          <>
            <Side title="My queue" action={<a className="tw-link" href="#/tickets">Open tickets</a>}>
              <Facts rows={[[<span key="1"><a href="#/tickets">T-0321 · Appointment reminders not reaching patients</a><small className="tw-block">Al Noor Dental · Urgent</small></span>, <b key="a" className="tw-danger">40 min left</b>], [<span key="2"><a href="#/tickets">T-0318 · Checkout page shows an error</a><small className="tw-block">Zaitoon Foods · High · 75% of SLA</small></span>, <b key="b" className="tw-warntext">18 h left</b>], [<span key="3"><a href="#/tickets">T-0322 · Change clinic timings on the contact page</a><small className="tw-block">Crescent Clinics · Normal</small></span>, '2 h 35 min left'], ['Waiting on client', '4'], ['Resolved this week', '11']]} />
            </Side>
            <p className="tw-rule"><b>Rule</b>Support dashboard: tickets, SLA and ratings only. Deals, quotes, invoice amounts and costs never show; billing tickets show the conversation, not the invoice.</p>
          </>
        }
      />
    </TeamShell>
  );
}

function DashViewer() {
  return (
    <TeamShell active="dashboard">
      <PageHeader title="Dashboard" description="Whole business · shared with you by Ayesha Khan · updated 4 min ago" actions={<><Period options={['This month', 'Last month', 'This quarter']} /><Button disabled>Export · not available</Button></>} />
      <Tiles tiles={[
        { label: 'Revenue this month', value: 'PKR 4.82M', note: 'Invoices issued before tax', progress: 80, progressText: '80% of 6.0M target', progressRight: 'PKR 1.18M to go' },
        { label: 'Cash collected', value: 'PKR 3.95M', delta: '12%', up: true, good: true, note: 'vs November · PKR 3.53M', spark: [2.9, 3.2, 3.0, 3.6, 3.5, 3.95], sparkFrom: 'Jul', sparkTo: 'Dec' },
        { label: 'Outstanding', value: 'PKR 2.31M', delta: '8%', up: false, good: true, note: '14 invoices · 3 overdue', spark: [2.1, 2.4, 2.2, 2.6, 2.5, 2.31], sparkFrom: 'Jul', sparkTo: 'Dec' },
        { label: 'Overdue', value: 'PKR 610K', pill: 'Needs attention', tone: 'danger', delta: '9%', up: true, good: false, note: '3 invoices · oldest 21 days', spark: [380, 450, 520, 600, 560, 610], sparkFrom: 'Jul', sparkTo: 'Dec' },
        { label: 'Weighted pipeline', value: 'PKR 9.4M', delta: '6%', up: true, good: true, note: '18 open deals', spark: [7.1, 7.8, 8.2, 8.0, 8.9, 9.4], sparkFrom: 'Jul', sparkTo: 'Dec' },
        { label: 'Win rate, 90 days', value: '38%', delta: '3 pts', up: true, good: true, note: 'Lead reply time 1 h 40 min', spark: [31, 33, 34, 36, 35, 38], sparkFrom: 'Jul', sparkTo: 'Dec' },
      ]} />
      <div className="tw-tiles">
        {[{ label: 'Gross margin', note: 'Ask Ayesha to share margins', who: 'Owner, Admin and Finance can see this' }, { label: 'Profit this month', note: 'Owner, Admin and Finance only', who: 'Hidden for the Viewer role' }].map((t) => (
          <div key={t.label} className="tw-locked" aria-label={`${t.label}: not shared with you. ${t.note}`}>
            <span>{t.label}</span>
            <strong><Lock aria-hidden="true" /> Locked</strong>
            <Badge size="dense">Not shared with you</Badge>
            <small>{t.note}</small>
            <small>{t.who}</small>
          </div>
        ))}
      </div>
      <Grid
        main={
          <Side title="Revenue by month, PKR">
            <p className="tw-small">Invoices issued, before tax · dashed line is the monthly target of 6.0M</p>
            <Bars label="Revenue by month" max={6.5} target={6} data={[['Jul', 3.6], ['Aug', 4.1], ['Sep', 3.9], ['Oct', 5.2], ['Nov', 5.6], ['Dec', 4.8]]} />
          </Side>
        }
        side={
          <>
            <Side title="Projects">
              <div className="tw-counts"><span><b>7</b>On track</span><span><b className="tw-warntext">2</b>At risk</span><span><b className="tw-danger">1</b>Off track</span></div>
              <Facts rows={[[<a key="1" href="#/projects">Crescent Clinics website</a>, <Badge key="a" size="dense" tone="warning">At risk · 2 days late</Badge>], [<a key="2" href="#/projects">Zaitoon Foods ordering app</a>, <Badge key="b" size="dense" tone="danger">Off track</Badge>]]} />
            </Side>
            <Side title="Time and workload this week" action={<a className="tw-link" href="#/workload">Open workload</a>}>
              <Facts rows={[['Hamza Ali', '46 of 40 h · 115% · 21 h 10 min logged'], ['Sara Javed', '35 of 40 h · 88% · 18 h logged'], ['Usman Tariq', '30 of 40 h · 75% · 24 h 30 min logged']]} />
              <p className="tw-small">Viewer: time entries and workload are readable (no export). Cost rates and costs per person stay hidden.</p>
            </Side>
          </>
        }
      />
    </TeamShell>
  );
}

function Dashboard() {
  const { role } = useTeam();
  switch (role) {
    case 'manager': return <DashManager />;
    case 'sales': return <DashSales />;
    case 'finance': return <DashFinance />;
    case 'member': return <DashMember />;
    case 'support': return <DashSupport />;
    case 'viewer': return <DashViewer />;
    default: return <DashOwner />;
  }
}

/* ------------------------------------------------------------------ */
/* Approvals                                                            */
/* ------------------------------------------------------------------ */

type FactTone = 'warn' | 'danger' | 'key' | 'ok' | undefined;
interface Req {
  id: string;
  group: 'me' | 'fin';
  kind: string;
  init: string;
  who: string;
  firstName: string;
  when: string;
  chip: Chip;
  amount: string;
  title: string;
  sub: string;
  approvers: string;
  why?: [string, string];
  facts: Array<[string, string, FactTone?, string?]>;
  noteBy: string;
  note: string;
  link?: [string, string];
  primary?: string;
  primaryHref?: string;
  alt?: string;
  altNote?: string;
  reject?: string;
  reasons?: string[];
  reasonText?: string;
  askText?: string;
  history: Array<[string, string]>;
  closed?: string;
  /** Roles that see this request in "Waiting for me". */
  for: string[];
  /** kv side effect when approved. */
  onApprove?: [string, unknown];
  onReject?: [string, unknown];
}

const REQS: Req[] = [
  { id: 'r1', group: 'me', for: ['owner', 'admin', 'manager'], kind: 'Discount above limit', init: 'BA', who: 'Bilal Ahmed (Sales)', firstName: 'Bilal', when: '30 Nov 2026, 16:40', chip: { label: 'Waiting 1 day', tone: 'warning' }, amount: 'AED 7,560 off',
    title: '18% discount on Brand refresh for Desert Rose Interiors', sub: 'Quote Q-0091 · AED 42,000 · limit is 15%',
    approvers: 'Approvers: Ayesha Khan (Owner) or Omar Farooq (Admin) · the first decision counts', why: ['18% is 3 points over your 15% limit', 'AED 1,260 more than you allow'],
    facts: [['Quote total before discount', 'AED 42,000'], ['Discount asked', '18% · AED 7,560', 'warn'], ['New total before tax', 'AED 34,440'], ['Workspace limit', '15% · AED 6,300', undefined, 'limit'], ['Margin after discount', '39% (target 45%)', 'warn', 'Owner, Admin, Finance only'], ['Client', 'Desert Rose Interiors, Dubai']],
    noteBy: 'Bilal wrote', note: 'Layla is comparing us with a Dubai studio that quoted AED 35,000. She told me she will sign this week at 18%. At 15% we lose the job, I think.',
    link: ['Open quote Q-0091', '/quotes'], primary: 'Approve 18%', reject: 'Reject', alt: 'Approve 15% instead', altNote: 'At 15%: AED 6,300 off, client pays AED 35,700 before tax. Bilal is told the new figure.',
    reasons: ['Offer 15% instead', 'Below our margin floor', 'Need more detail'], reasonText: 'We can go to 15%. Offer Layla one extra social post template instead of the extra 3%.',
    askText: 'Can we keep 15% and add 2 extra Instagram templates instead? Ask Layla before Thursday.', history: [['30 Nov 16:40', 'Bilal asked for 18% on Q-0091'], ['1 Dec 09:00', 'Reminder: shown on your Today']] },
  { id: 'r2', group: 'me', for: ['owner'], kind: 'Contract countersignature', init: 'C', who: 'Coconut OS, after the client signed', firstName: 'Sara', when: '1 Dec 2026, 08:05', chip: { label: 'Client signed 2 h ago', tone: 'info' }, amount: 'PKR 180,000 / month',
    title: 'Countersign the Crescent Clinics social media retainer', sub: '12 months · signed by Dr. Sana Mir', approvers: 'Signer: Ayesha Khan (Owner, default signer)', why: ['Client signed 2 h ago', 'the retainer starts when you countersign'],
    facts: [['Monthly fee', 'PKR 180,000'], ['Term', '12 months from 1 Jan 2027'], ['Contract value', 'PKR 2,160,000', 'key'], ['Signed by client', 'Dr. Sana Mir, 1 Dec 08:05', undefined, 'Signed'], ['Locked clauses', 'Unchanged from template', undefined, 'No edits'], ['First invoice', 'Draft on 1 Jan 2027']],
    noteBy: 'Sara Javed (deal owner) wrote', note: 'Dr. Sana signed on her phone this morning. No changes to the template. Kickoff call is at 11:00 today.',
    link: ['Read the signed contract', '/contracts'], primary: 'Review and countersign', primaryHref: '/contracts', reject: 'Decline to sign', reasons: ['Terms need a change', 'Wrong signer on our side', 'Other'], askText: 'Did Dr. Sana agree to the 30-day notice clause on the call?',
    history: [['28 Nov 14:10', 'Sara sent the contract to Dr. Sana Mir'], ['1 Dec 08:05', 'Dr. Sana Mir signed']] },
  { id: 'r3', group: 'me', for: ['owner', 'admin'], kind: 'Coconut OS support access', init: 'CS', who: 'Coconut OS Support (staff)', firstName: 'Coconut OS Support', when: '1 Dec 2026, 09:30', chip: { label: 'Answer within 24 h', tone: 'warning' }, amount: 'Read-only · 24 h',
    title: 'Let Coconut OS Support look at your Meta Lead Ads connection', sub: 'Integrations and Automations', approvers: 'Approvers: Ayesha Khan (Owner) or Omar Farooq (Admin)', why: ['Coconut OS can’t see anything until you allow it', 'expires in 24 h'],
    facts: [['Scope', 'Integrations, Automations (read-only)'], ['Duration', '24 hours, then ends by itself', 'warn'], ['Can see', 'Settings and error logs'], ['Cannot see', 'Messages, files, money figures', undefined, 'Stays private'], ['Ticket', 'CS-20871'], ['Logged in', 'Staff audit log']],
    noteBy: 'Coconut OS Support wrote', note: 'Two Meta Lead Ads forms stopped sending leads on 29 Nov. We need to read the connection settings and error log to fix the field mapping.',
    link: ['See the support access log', '/settings'], primary: 'Allow for 24 hours', reject: 'Decline', reasons: ['Not needed now', 'Too wide a scope', 'Other'], askText: 'Can you fix this with only the Integrations area, not Automations?', history: [['1 Dec 09:30', 'Request sent by Coconut OS Support']] },
  { id: 'r4', group: 'me', for: ['owner', 'finance'], kind: 'Expense claim', init: 'HA', who: 'Hamza Ali (Member)', firstName: 'Hamza', when: '30 Nov 2026, 12:15', chip: { label: 'Waiting 1 day', tone: 'warning' }, amount: 'PKR 18,500',
    title: 'Stock photos for the Crescent Clinics website', sub: 'Receipt attached · billable to client', approvers: 'Approvers: Nadia Iqbal (Finance) or Ayesha Khan (Owner)', why: ['Billable to Crescent Clinics website', 'receipt attached'],
    facts: [['Amount', 'PKR 18,500', 'key'], ['Category', 'Software and assets'], ['Project', 'Crescent Clinics website'], ['Billable', 'Yes, add to next invoice', undefined, 'Billable'], ['Receipt', 'shutterstock-receipt.pdf', undefined, 'Attached'], ['Paid with', 'Own card, repay in salary']],
    noteBy: 'Hamza wrote', note: '12 photos of clinic interiors for the homepage and Services pages. Dr. Sana picked them from the shortlist.',
    link: ['Open expense', '/expenses'], primary: 'Approve', reject: 'Reject', reasons: ['Receipt unclear', 'Not billable', 'Other'], askText: 'Is the licence for web and social use?', history: [['30 Nov 12:15', 'Hamza submitted the claim']],
    onApprove: ['expense.photos', 'approved'], onReject: ['expense.photos', 'rejected'] },
  { id: 'r9', group: 'me', for: ['owner', 'admin', 'manager'], kind: 'Client welcome message', init: 'C', who: 'Coconut OS, at hand-over', firstName: 'Sara', when: '1 Dec 2026, 08:10', chip: { label: 'Client waiting', tone: 'info' }, amount: 'WhatsApp + email',
    title: 'Approve the welcome message to Crescent Clinics', sub: 'Social media retainer · project manager Sara Javed is away today', approvers: 'Approvers: the project manager (Sara Javed), Ayesha Khan (Owner) or Omar Farooq (Admin)', why: ['Sent to the client only after someone approves', 'until the workspace sets welcome messages to automatic'],
    facts: [['To', 'Dr. Sana Mir, Ali Raza'], ['Channel', 'WhatsApp and email'], ['Includes', 'PM name, portal link, kickoff booking link'], ['Written by', 'AI from the "Retainer welcome" template', undefined, 'AI draft']],
    noteBy: 'Draft message', note: 'Assalam o Alaikum Dr. Sana, welcome to Coconut Studio. Sara Javed will run your social media retainer. Your portal is ready, and you can book the kickoff call here.',
    link: ['Open the project', '/projects'], primary: 'Approve and send', reject: 'Send back', reasons: ['Wrong contact', 'Change the wording', 'Other'], askText: 'Sara, should Ali Raza be on this message too?', history: [['1 Dec 08:06', 'Contract countersigned · project created'], ['1 Dec 08:10', 'Welcome message drafted']] },
  { id: 'r10', group: 'me', for: ['owner', 'manager'], kind: 'High-value quote', init: 'BA', who: 'Bilal Ahmed (Sales)', firstName: 'Bilal', when: '1 Dec 2026, 10:20', chip: { label: 'Waiting 1 h', tone: 'warning' }, amount: 'PKR 2,200,000',
    title: 'Send the ERP dashboard quote to Indus Textiles', sub: 'Quote Q-0094 · above the PKR 2,000,000 high-value limit', approvers: 'Approvers: Sara Javed (Manager) or Ayesha Khan (Owner)', why: ['Total is above your PKR 2,000,000 limit', 'the quote is locked until someone decides'],
    facts: [['Quote total', 'PKR 2,200,000', 'key'], ['Limit', 'PKR 2,000,000', undefined, 'limit'], ['Discount', 'None'], ['Payment plan', '30% upfront, 3 milestones']],
    noteBy: 'Bilal wrote', note: 'Ahmed sahib asked for the proposal by Friday. Scope is the 3 reports they want first plus a phase 2 option.',
    link: ['Open quote Q-0094', '/quotes'], primary: 'Approve', reject: 'Reject', reasons: ['Scope too large', 'Price needs a check', 'Other'], askText: 'Can we split phase 2 into a separate quote?', history: [['1 Dec 10:20', 'Bilal asked to send Q-0094']] },
  { id: 'r11', group: 'me', for: ['owner', 'manager'], kind: 'Contract draft', init: 'BA', who: 'Bilal Ahmed (Sales)', firstName: 'Bilal', when: '1 Dec 2026, 09:05', chip: { label: 'Waiting 2 h', tone: 'warning' }, amount: 'AED 34,440',
    title: 'Approve the Desert Rose brand refresh contract draft', sub: 'Contracts need approval is on · one clause changed from the template', approvers: 'Approvers: Sara Javed (Manager) or Ayesha Khan (Owner)', why: ['Payment terms changed from 15 to 30 days', 'locked clauses unchanged'],
    facts: [['Contract value', 'AED 34,440', 'key'], ['Template', 'Design services v3'], ['Changed clause', 'Payment terms 30 days', 'warn'], ['Signer', 'Layla Haddad']],
    noteBy: 'Bilal wrote', note: 'Layla asked for 30-day terms because their finance team pays monthly.',
    link: ['Open contract draft', '/contracts'], primary: 'Approve draft', reject: 'Send back', reasons: ['Keep 15-day terms', 'Wrong signer', 'Other'], askText: 'Can we ask for 50% upfront if terms are 30 days?', history: [['1 Dec 09:05', 'Bilal asked to approve the draft']] },
  { id: 'r12', group: 'me', for: ['owner'], kind: 'Change request price', init: 'SJ', who: 'Sara Javed (Manager)', firstName: 'Sara', when: '30 Nov 2026, 15:30', chip: { label: 'Waiting 1 day', tone: 'warning' }, amount: 'PKR 210,000',
    title: 'Price for "Urdu version of 6 pages" on Crescent Clinics website', sub: 'Above Sara’s PKR 150,000 change request limit · +6 days', approvers: 'Approvers: Ayesha Khan (Owner) · over Sara’s limit', why: ['PKR 60,000 over Sara’s limit', 'the client sees the price only after approval'],
    facts: [['Price', 'PKR 210,000', 'key'], ['Time impact', '+6 working days'], ['Manager limit', 'PKR 150,000', undefined, 'limit'], ['Requested by client', 'Dr. Sana Mir, 29 Nov']],
    noteBy: 'Sara wrote', note: 'Hamza needs 4 days for layouts and Usman 2 days for the build. Fonts are already licensed.',
    link: ['Open change request', '/projects'], primary: 'Approve price', reject: 'Reject', reasons: ['Price too high', 'Include in current scope', 'Other'], askText: 'Can we do it in 5 days if Usman starts in parallel?', history: [['29 Nov 17:20', 'Dr. Sana Mir asked for an Urdu version'], ['30 Nov 15:30', 'Sara priced it and asked you']] },
  { id: 'r13', group: 'me', for: ['owner', 'admin'], kind: '2FA reset', init: 'UT', who: 'Usman Tariq (Member)', firstName: 'Usman', when: '1 Dec 2026, 09:55', chip: { label: 'Locked out', tone: 'danger' }, amount: 'Identity check',
    title: 'Reset two-step sign-in for Usman Tariq', sub: 'Lost his phone · cannot sign in until this is approved', approvers: 'Approvers: Ayesha Khan (Owner) or Omar Farooq (Admin)', why: ['Confirm it is really Usman before you approve', 'call him on his saved number'],
    facts: [['Saved phone', '+92 300 •••• 412'], ['Last sign-in', '30 Nov 18:40, Lahore'], ['Request from', 'Sign-in page, Lahore', 'ok', 'Usual city'], ['After approval', 'He sets up 2FA again at next sign-in']],
    noteBy: 'Usman wrote', note: 'My phone was stolen last night. I have a new SIM with the same number.',
    link: ['Open Usman’s profile', '/settings'], primary: 'Approve reset', reject: 'Decline', reasons: ['Could not confirm identity', 'Other'], askText: 'Please call me from your saved number first.', history: [['1 Dec 09:55', 'Usman asked for a reset']] },
  { id: 'r5', group: 'fin', for: ['owner', 'admin', 'finance'], kind: 'Payment claimed by Raast', init: 'KS', who: 'Kamran Sheikh (Zaitoon Foods)', firstName: 'Kamran', when: '30 Nov 2026, 18:42', chip: { label: 'Proof uploaded', tone: 'info' }, amount: 'PKR 56,800',
    title: 'Confirm PKR 56,800 for INV-0139', sub: 'Zaitoon Foods · Raast payment · invoice 9 days overdue', approvers: 'Usually Nadia Iqbal (Finance) · you can also confirm as Owner', why: ['Amount matches INV-0139', 'check it reached Meezan Bank before you confirm'],
    facts: [['Invoice', 'INV-0139 · PKR 56,800', 'key'], ['For', 'Hosting and support, Oct and Nov'], ['Paid to', 'Raast ID 0300 1234567'], ['Payment date', '30 Nov 2026, 18:42'], ['Purpose', 'INV-0139 · amount matches', 'ok', 'Matches'], ['Reminders', 'Paused while we check']],
    noteBy: 'Kamran wrote in the portal', note: 'Paid the hosting invoice by Raast. Screenshot attached.',
    link: ['Open in Payments to confirm', '/invoices'], primary: 'Confirm payment received', reject: 'Not received', reasons: ['Not in our bank yet', 'Amount does not match', 'Other'], askText: 'Which bank did you send it from? We cannot see it yet.', history: [['30 Nov 18:42', 'Kamran Sheikh uploaded proof'], ['30 Nov 18:42', 'Reminders paused']],
    onApprove: ['pay.zaitoon', 'confirmed'], onReject: ['pay.zaitoon', 'not-received'] },
  { id: 'r5b', group: 'fin', for: ['finance'], kind: 'Bank transfer', init: 'KR', who: 'Kohsar Realty', firstName: 'Kohsar Realty', when: '1 Dec 2026, 09:58', chip: { label: 'PKR 5,800 short', tone: 'warning' }, amount: 'PKR 52,200',
    title: 'Confirm PKR 52,200 for INV-0146', sub: 'Kohsar Realty · bank transfer to Meezan · withholding tax certificate attached', approvers: 'Nadia Iqbal (Finance) · Ayesha Khan (Owner) can also confirm', why: ['10% withholding tax deducted', 'record the certificate with the payment'],
    facts: [['Invoice', 'INV-0146 · PKR 58,000', 'key'], ['Received', 'PKR 52,200', 'warn'], ['Difference', 'PKR 5,800 withholding tax'], ['Certificate', 'wht-certificate-nov.pdf', undefined, 'Attached']],
    noteBy: 'Kohsar Realty wrote', note: 'Paid INV-0146 less 10% withholding tax. Certificate attached.',
    link: ['Open the invoice', '/invoices'], primary: 'Confirm received', reject: 'Not received', reasons: ['Not in our bank yet', 'Amount does not match', 'Other'], askText: 'Can you send the CPR number for the tax deducted?', history: [['1 Dec 09:58', 'Kohsar Realty sent the transfer']],
    onApprove: ['pay.kohsar', 'confirmed'], onReject: ['pay.kohsar', 'not-received'] },
  { id: 'r6', group: 'fin', for: ['owner', 'admin', 'finance'], kind: 'Invoice draft before sending', init: 'C', who: 'Coconut OS, milestone done', firstName: 'Sara', when: '1 Dec 2026, 07:00', chip: { label: 'Tax rate missing', tone: 'danger' }, amount: 'PKR 283,080',
    title: 'Draft invoice for Al Noor Dental, milestone 3', sub: 'Milestone 3, time and expenses · number given when sent', approvers: 'Usually Nadia Iqbal (Finance) · you can also approve as Owner', why: ['One line has no tax rate', 'Al Noor Dental already owes PKR 240,000 on INV-0142'],
    facts: [['Total', 'PKR 283,080', 'key'], ['Includes', 'Milestone 3, time and expenses'], ['Check first', 'Tax rate missing on one line', 'warn'], ['Due', '16 Dec 2026, 15 days after sending'], ['Client already owes', 'PKR 240,000 (INV-0142, 7 days late)', 'danger'], ['Send by', 'WhatsApp and email']],
    noteBy: 'Sara Javed (project manager) wrote', note: 'Dr. Imran approved the testing build on 30 Nov. Milestone 3 is done.',
    link: ['Open the draft', '/invoices'], primary: 'Approve and send', reject: 'Send back', reasons: ['Hold until INV-0142 is paid', 'Wrong amount', 'Other'], askText: 'Should we wait for INV-0142 to be paid first?', history: [['1 Dec 07:00', 'Draft created when milestone 3 was approved']] },
  { id: 'r7', group: 'fin', for: ['owner', 'admin', 'finance'], kind: 'Payment claimed by Raast', init: 'PM', who: 'Pindi Motors', firstName: 'Pindi Motors', when: '30 Nov 2026, 20:15', chip: { label: 'Decided by Nadia', tone: 'success' }, amount: 'PKR 116,000',
    title: 'Confirm PKR 116,000 for INV-0140', sub: 'Pindi Motors · Raast payment', approvers: 'Usually Nadia Iqbal (Finance) · you can also confirm as Owner',
    closed: 'Already decided by someone else. Nadia Iqbal (Finance) confirmed the payment at 09:12. Nothing for you to do.',
    facts: [['Invoice', 'INV-0140 · PKR 116,000'], ['For', 'Social media, November'], ['Payment date', '30 Nov 2026'], ['Status now', 'Paid · seen in Meezan app', 'ok']],
    noteBy: 'Pindi Motors wrote in the portal', note: 'Paid by Raast for November social media.', link: ['Open Payments to confirm', '/invoices'], history: [['30 Nov 20:15', 'Pindi Motors uploaded proof'], ['1 Dec 09:12', 'Nadia confirmed · receipt sent']] },
  { id: 'r8', group: 'fin', for: ['owner', 'admin', 'finance'], kind: 'Expense claim', init: 'UT', who: 'Usman Tariq (Member)', firstName: 'Usman', when: '30 Nov 2026, 19:10', chip: { label: 'Withdrawn', tone: 'neutral' }, amount: 'PKR 3,200',
    title: 'Taxi to the Zaitoon Foods office', sub: 'Karachi', approvers: 'Approvers: Nadia Iqbal (Finance) or Ayesha Khan (Owner)',
    closed: 'Request withdrawn. Usman withdrew this at 09:50: "Added it to the Zaitoon trip claim instead."',
    facts: [['Amount', 'PKR 3,200'], ['Project', 'Zaitoon Foods ordering app']], noteBy: 'Usman wrote', note: 'Airport to client office and back, 28 Nov.', link: ['Open expense', '/expenses'], history: [['30 Nov 19:10', 'Usman submitted the claim'], ['1 Dec 09:50', 'Usman withdrew it']] },
];

const MARGIN_ROLES = ['owner', 'admin', 'finance'];

function Approvals({ sub }: { sub: string[] }) {
  const { role, get, put } = useTeam();
  const toast = useToast();
  const decided = get<Record<string, string>>('approvals.decided', {});
  const discount = get<string>('discount', 'pending');
  const isSales = role === 'sales';
  const visible = REQS.filter((r) => r.for.includes(role === 'admin' ? 'admin' : role)).map((r) => {
    const outcome = r.id === 'r1' ? (discount === 'pending' ? undefined : discount) : r.onApprove && get(r.onApprove[0], 'open') !== 'open' ? String(get(r.onApprove[0], '')) : decided[r.id];
    return { r, outcome };
  });
  const waiting = visible.filter((v) => !v.outcome && !v.r.closed);
  const [tab, setTab] = useState<'waiting' | 'mine' | 'done'>(isSales ? 'mine' : 'waiting');
  const [sel, setSel] = useState<string>(sub[0] === 'discount' ? 'r1' : (waiting[0]?.r.id ?? visible[0]?.r.id ?? 'r1'));
  const [panel, setPanel] = useState<'none' | 'reject' | 'ask'>('none');
  const [type, setType] = useState('All types');

  if (isSales && sub[0] === 'discount') return <SalesDiscount />;

  const current = visible.find((v) => v.r.id === sel) ?? visible[0];
  const decide = (r: Req, outcome: string, message: string, kv?: [string, unknown]) => {
    const before = { ...decided };
    if (r.id === 'r1') {
      put('discount', outcome === 'rejected' ? 'rejected' : 'approved');
      put('discount.pct', outcome === 'approved-15' ? 15 : 18);
      toast.undo(message, () => put('discount', 'pending'));
    } else if (kv) {
      put(kv[0], kv[1]);
      toast.undo(message, () => put(kv[0], 'open'));
    } else {
      put('approvals.decided', { ...decided, [r.id]: outcome });
      toast.undo(message, () => put('approvals.decided', before));
    }
    setPanel('none');
    const next = waiting.find((v) => v.r.id !== r.id);
    if (next) setSel(next.r.id);
  };

  const mine = isSales
    ? [
        { kind: 'Discount above limit', title: '18% discount on Brand refresh for Desert Rose Interiors', sub: 'Quote Q-0091 · submitted 30 Nov 16:40', amount: 'AED 7,560 off', chip: discount === 'approved' ? { label: 'Approved by Ayesha Khan', tone: 'success' as Tone } : discount === 'rejected' ? { label: 'Rejected by Ayesha Khan', tone: 'danger' as Tone } : discount === 'withdrawn' ? { label: 'Withdrawn', tone: 'neutral' as Tone } : { label: 'Waiting for Ayesha Khan', tone: 'warning' as Tone }, note: 'You can’t approve your own request, so it went to the Owner.', open: discount === 'pending', href: '/approvals/discount' },
        { kind: 'High-value quote', title: 'Send the ERP dashboard quote to Indus Textiles', sub: 'Quote Q-0094 · submitted 1 Dec 10:20', amount: 'PKR 2,200,000', chip: { label: 'Waiting for Sara Javed', tone: 'warning' as Tone }, note: 'Above the PKR 2,000,000 limit. The quote is locked until someone decides.', open: true, href: '/quotes' },
        { kind: 'Contract draft', title: 'Approve the Desert Rose brand refresh contract draft', sub: 'Submitted 1 Dec 09:05', amount: 'AED 34,440', chip: { label: 'Waiting for Sara Javed', tone: 'warning' as Tone }, note: 'One clause changed from the template: payment terms 30 days.', open: true, href: '/contracts' },
      ]
    : [
        { kind: 'Expense claim', title: 'Client lunch with Margalla Properties', sub: 'Submitted 1 Dec 09:05 · receipt attached', amount: 'PKR 9,800', chip: { label: 'Waiting for Nadia Iqbal', tone: 'warning' as Tone }, note: 'You can’t approve your own request, so it went to Finance.', open: true, href: '/expenses' },
        { kind: 'Discount above limit', title: '20% on Mobile app phase 2 for Al Noor Dental', sub: 'Quote Q-0084 · submitted 25 Nov', amount: 'PKR 3,100,000', chip: { label: 'Approved by Omar Farooq', tone: 'success' as Tone }, note: 'Your own discount went to the next person up (Admin). 26 Nov 11:20.', open: false, href: '/quotes' },
      ];
  const doneRows: Array<[string, string, string, Tone, string, string]> = [
    ...visible.filter((v) => v.outcome).map((v) => [v.r.title, v.r.who, v.outcome!.startsWith('rejected') || v.outcome === 'not-received' ? 'Rejected' : 'Approved', (v.outcome!.startsWith('rejected') || v.outcome === 'not-received' ? 'danger' : 'success') as Tone, 'You', 'Just now'] as [string, string, string, Tone, string, string]),
    ['Raast payment · INV-0140 Pindi Motors, PKR 116,000', 'Claimed by Pindi Motors', 'Confirmed', 'success', 'Nadia Iqbal (Finance)', '1 Dec 09:12'],
    ['Expense · AWS hosting for Zaitoon Foods app, PKR 42,300', 'Usman Tariq', 'Approved', 'success', 'You', '30 Nov 17:10'],
    ['Discount 20% · Mobile app phase 2, Al Noor Dental', 'Your request', 'Approved', 'success', 'Omar Farooq (Admin)', '26 Nov 11:20'],
    ['Invoice draft · INV-0151 Rawal Builders, PKR 92,800', 'SEO retainer, December', 'Approved', 'success', 'Nadia Iqbal (Finance) · sent on WhatsApp and email', '27 Nov 09:15'],
    ['Discount 25% · Packaging design, Zaitoon Foods', 'Bilal Ahmed', 'Rejected', 'danger', 'You · "Below our margin floor. Offered 15% with faster delivery."', '12 Nov 10:30'],
  ];
  const groups = [
    { key: 'me', title: 'Needs you', sub: role === 'manager' ? 'Requests from your team · most urgent first' : role === 'finance' ? 'Money approvals · most urgent first' : 'Only you or another Owner or Admin can decide these · most urgent first' },
    { key: 'fin', title: 'You can also decide', sub: 'Usually Finance decides · whoever decides first, the other sees it as done' },
  ].map((g) => {
    const list = visible.filter((v) => (role === 'finance' ? true : v.r.group === g.key) && (type === 'All types' || v.r.kind.toLowerCase().includes(type.toLowerCase().replace(/s$/, ''))));
    return { ...g, rows: role === 'finance' && g.key === 'fin' ? [] : list };
  }).filter((g) => g.rows.length);

  return (
    <TeamShell active="approvals">
      <PageHeader title="Approvals" description="Requests that need a decision. Approve, reject with a reason, or ask a question first." actions={<div className="tw-period"><Select aria-label="Type" value={type} onValueChange={setType} options={['All types', 'Discounts', 'Contracts', 'Expenses', 'Payments', 'Invoice drafts', 'Quotes'].map((o) => ({ value: o, label: o }))} /></div>} />
      <div className="tw-tabs" role="tablist" aria-label="Approval lists">
        {([['waiting', 'Waiting for me', waiting.length], ['mine', 'Requested by me', mine.length], ['done', 'Done', doneRows.length]] as const).map(([k, l, c]) => (
          <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}>{l} <span>{c}</span></button>
        ))}
      </div>
      <p className="tw-small">Nobody approves their own request. Your own requests go to the next person up. Requests waiting more than 2 working days remind the approver once and show on their manager&apos;s Today.</p>

      {tab === 'waiting' && (isSales ? (
        <p className="tw-empty">Sales can only request approvals. Your requests are under &quot;Requested by me&quot;.</p>
      ) : (
        <div className="tw-appr">
          <div className="tw-appr__list" aria-label="Requests">
            {groups.map((g) => (
              <section key={g.key} className="tw-appr__group">
                <h2>{g.title} <span className="tw-count">{g.rows.filter((v) => !v.outcome && !v.r.closed).length}</span></h2>
                <p className="tw-small">{g.sub}</p>
                {g.rows.map(({ r, outcome }) => (
                  <button key={r.id} type="button" className={sel === r.id ? 'tw-req tw-req--on' : 'tw-req'} aria-pressed={sel === r.id} onClick={() => { setSel(r.id); setPanel('none'); }}>
                    <span className={outcome || r.closed ? 'tw-av tw-av--off' : 'tw-av'}>{r.init}</span>
                    <span className="tw-req__body">
                      <span className="tw-item__chips"><small>{r.kind}</small><Badge size="dense" tone={outcome ? (outcome.startsWith('rejected') || outcome === 'not-received' ? 'danger' : 'success') : r.chip.tone}>{outcome ? (outcome.startsWith('rejected') || outcome === 'not-received' ? 'Rejected' : 'Approved') : r.chip.label}</Badge></span>
                      <strong>{r.title}</strong>
                      <small>{r.sub}</small>
                    </span>
                    <b>{r.amount}</b>
                  </button>
                ))}
              </section>
            ))}
          </div>
          {current && <ReqDetail r={current.r} outcome={current.outcome} role={role} panel={panel} setPanel={setPanel} decide={decide} />}
        </div>
      ))}

      {tab === 'mine' && (
        <div className="tw-table" role="table" aria-label="Requested by me">
          <div role="row" className="tw-table__head"><span role="columnheader">Request</span><span role="columnheader">Amount</span><span role="columnheader">Status</span><span role="columnheader">Actions</span></div>
          {mine.map((m) => (
            <div role="row" key={m.title}>
              <span role="cell"><small className="tw-block">{m.kind}</small><strong>{m.title}</strong><small className="tw-block">{m.sub}</small></span>
              <span role="cell">{m.amount}</span>
              <span role="cell"><Badge size="dense" tone={m.chip.tone}>{m.chip.label}</Badge><small className="tw-block">{m.note}</small></span>
              <span role="cell" className="tw-item__actions">
                {m.open && <Button size="sm" onClick={() => toast.success('One reminder will go on 3 Dec if it is still open.')}>Remind 3 Dec</Button>}
                {m.open && m.href === '/approvals/discount' && <Button size="sm" variant="danger-ghost" onClick={() => { put('discount', 'withdrawn'); toast.undo('Request withdrawn. The quote is back at 15%.', () => put('discount', 'pending')); }}>Withdraw</Button>}
                <LinkBtn href={`#${m.href}`}>View</LinkBtn>
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === 'done' && (
        <>
          <div className="tw-table" role="table" aria-label="Done">
            <div role="row" className="tw-table__head"><span role="columnheader">Request</span><span role="columnheader">Outcome</span><span role="columnheader">Decided by · reason</span><span role="columnheader">When</span></div>
            {doneRows.map(([t, s, o, tone, by, when]) => (
              <div role="row" key={t + when}><span role="cell"><strong>{t}</strong><small className="tw-block">{s}</small></span><span role="cell"><Badge size="dense" tone={tone}>{o}</Badge></span><span role="cell">{by}</span><span role="cell">{when}</span></div>
            ))}
          </div>
          <p className="tw-small">Showing the last 30 days · <button type="button" className="tw-linkbtn">Load older</button></p>
        </>
      )}
    </TeamShell>
  );
}

function ReqDetail({ r, outcome, role, panel, setPanel, decide }: {
  r: Req; outcome?: string; role: string; panel: 'none' | 'reject' | 'ask'; setPanel: (p: 'none' | 'reject' | 'ask') => void;
  decide: (r: Req, outcome: string, message: string, kv?: [string, unknown]) => void;
}) {
  const { go } = useTeam();
  const toast = useToast();
  const [reason, setReason] = useState(r.reasonText ?? '');
  const [pick, setPick] = useState(r.reasonText ? 0 : -1);
  const [ask, setAsk] = useState(r.askText ?? '');
  useEffect(() => { setReason(r.reasonText ?? ''); setPick(r.reasonText ? 0 : -1); setAsk(r.askText ?? ''); }, [r]);
  const seesMargin = MARGIN_ROLES.includes(role);
  const facts = r.facts.filter(([k]) => seesMargin || !k.startsWith('Margin'));
  const closedText = r.closed ?? (outcome ? `You decided: ${outcome.startsWith('rejected') || outcome === 'not-received' ? 'rejected' : 'approved'}. ${r.firstName} has been told.` : null);
  return (
    <article className="tw-detail" aria-labelledby="tw-req-title">
      <div className="tw-item__chips"><Badge size="dense">{r.kind}</Badge><Badge size="dense" tone={r.chip.tone}>{r.chip.label}</Badge></div>
      <h2 id="tw-req-title">{r.title}</h2>
      <p className="tw-small"><span className="tw-av tw-av--sm">{r.init}</span> Requested by {r.who} · {r.when}</p>
      <p className="tw-small">{r.approvers}</p>
      {r.why && !closedText && <div className="tw-why"><b>{r.why[0]}</b> · {r.why[1]}</div>}
      {closedText && <div className="tw-closed">{closedText}</div>}
      <dl className="tw-factgrid">
        {facts.map(([k, v, tone, tag]) => (
          <div key={k} className={tone ? `tw-fact tw-fact--${tone}` : 'tw-fact'}><dt>{k}</dt><dd>{v}{tag && <Badge size="dense" tone={tag === 'Owner, Admin, Finance only' || tag === 'limit' ? 'neutral' : tag === 'AI draft' ? 'info' : 'success'}>{tag}</Badge>}</dd></div>
        ))}
        {!seesMargin && r.id === 'r1' && <div className="tw-fact"><dt>Margin</dt><dd>Not shown to Managers</dd></div>}
      </dl>
      <figure className="tw-note"><figcaption>{r.noteBy}</figcaption><p>{r.note}</p></figure>
      {r.id === 'r1' && seesMargin && !closedText && (
        <div className="tw-draft">
          <AIEyebrow>AI context · not a decision</AIEyebrow>
          <p>Dubai deals this year closed at a 12% median discount.</p>
          <p>Bilal asked for 3 discounts over the limit since August; 2 were approved and both closed.</p>
          <p>Desert Rose&apos;s social retainer is At risk (waiting on the client), and INV-0147 AED 12,600 is due 4 Dec.</p>
        </div>
      )}
      {r.link && <a className="tw-link" href={`#${r.link[1]}`}>{r.link[0]}</a>}
      {!closedText && r.primary && (
        <div className="tw-decide">
          <h3>Your decision</h3>
          <div className="tw-item__actions">
            <Button variant="primary" onClick={() => {
              if (r.primaryHref) { go(r.primaryHref); return; }
              decide(r, 'approved', `${r.primary} · ${r.firstName} is told in the app and on WhatsApp`, r.onApprove);
            }}>{r.primary}</Button>
            {r.alt && <Button onClick={() => decide(r, 'approved-15', 'Approved at 15% · Bilal is told the new figure')}>{r.alt}</Button>}
            <Button variant="danger-outline" aria-expanded={panel === 'reject'} onClick={() => setPanel(panel === 'reject' ? 'none' : 'reject')}>{r.reject}</Button>
            <Button variant="ghost" aria-expanded={panel === 'ask'} onClick={() => setPanel(panel === 'ask' ? 'none' : 'ask')}>Ask a question</Button>
          </div>
          {r.altNote && panel === 'none' && <p className="tw-small">{r.altNote}</p>}
          {panel === 'reject' && (
            <div className="tw-panel tw-panel--danger">
              <strong>Reason for rejecting · required</strong>
              <p className="tw-small">{r.firstName} sees this reason straight away. Pick one or write your own.</p>
              <div className="tw-pills">{r.reasons?.map((q, i) => <button key={q} type="button" className={pick === i ? 'tw-pill tw-pill--ok' : 'tw-pill'} aria-pressed={pick === i} onClick={() => { setPick(i); if (!reason) setReason(q); }}>{q}</button>)}</div>
              <Textarea aria-label="Reason for rejecting" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />
              <div className="tw-item__actions">
                <Button variant="danger" disabled={!reason.trim()} onClick={() => {
                  if (r.id === 'r1') { /* keep the reason for Bilal's Today */ }
                  decide(r, 'rejected', `Rejected · ${r.firstName} sees your reason`, r.onReject);
                }}>Reject and tell {r.firstName}</Button>
                <Button variant="ghost" onClick={() => setPanel('none')}>Cancel</Button>
              </div>
              <p className="tw-small">The button stays off until a reason is written.</p>
            </div>
          )}
          {panel === 'ask' && (
            <div className="tw-panel">
              <strong>Question for {r.firstName} · the request stays open until you decide</strong>
              <Textarea aria-label={`Question for ${r.firstName}`} value={ask} onChange={(e) => setAsk(e.target.value)} rows={3} />
              <div className="tw-item__actions"><Button variant="primary" disabled={!ask.trim()} onClick={() => { setPanel('none'); toast.success(`Question sent to ${r.firstName}`); }}>Send question</Button></div>
            </div>
          )}
        </div>
      )}
      <div className="tw-history">
        <h3>History</h3>
        <ul>{r.history.map(([t, e]) => <li key={t + e}><span>{t}</span>{e}</li>)}</ul>
      </div>
    </article>
  );
}

/** Design: DiscountApproval part 3, what Bilal sees after the decision. */
function SalesDiscount() {
  const { get, put, go } = useTeam();
  const toast = useToast();
  const discount = get<string>('discount', 'pending');
  const pct = get('discount.pct', 18);
  return (
    <TeamShell active="approvals">
      <PageHeader back={<a className="tw-link" href="#/approvals">Approvals</a>} title="18% discount on Brand refresh" description="Desert Rose Interiors, Dubai · Q-0091 · your request" />
      <div className="tw-detail tw-detail--narrow">
        <dl className="tw-factgrid">
          <div className="tw-fact"><dt>Subtotal</dt><dd>AED 42,000</dd></div>
          <div className="tw-fact tw-fact--warn"><dt>Discount 18%</dt><dd>−AED 7,560</dd></div>
          <div className="tw-fact"><dt>New subtotal</dt><dd>AED 34,440</dd></div>
          <div className="tw-fact"><dt>Over your 15% limit by</dt><dd>AED 1,260</dd></div>
        </dl>
        <p className="tw-small">Sales view: no cost or margin shown</p>
        <figure className="tw-note"><figcaption>Your reason</figcaption><p>Layla is comparing us with a Dubai studio quoting AED 35,000. She will sign this week if we match, and she has a showroom signage project (about AED 18,000) for January.</p></figure>
        {discount === 'pending' && (
          <>
            <div className="tw-waiting"><b>Waiting for Ayesha Khan (Owner)</b>You can&apos;t approve your own request. The Sales team has no manager, so the Owner decides. Admin Omar Farooq can also approve if Ayesha is away.</div>
            <div className="tw-item__actions">
              <Button onClick={() => go('/quotes')}>Open quote</Button>
              <Button variant="danger-ghost" onClick={() => { put('discount', 'withdrawn'); toast.undo('Request withdrawn. The quote is back at 15%.', () => put('discount', 'pending')); }}>Withdraw request</Button>
            </div>
          </>
        )}
        {discount === 'approved' && (
          <div className="tw-closed tw-closed--ok"><b>Approved by Ayesha · 10:12</b> {pct}% applied. Quote Q-0091 is ready to send. <a href="#/quotes">Send quote</a></div>
        )}
        {discount === 'rejected' && (
          <div className="tw-closed tw-closed--bad"><b>Rejected · 10:12</b> &quot;Stay at 15%; offer faster delivery instead.&quot; Discount reset to 15%. You can ask again with a new reason.</div>
        )}
        {discount === 'withdrawn' && (
          <div className="tw-closed">You withdrew this request. The quote is back at 15%. <button type="button" className="tw-linkbtn" onClick={() => put('discount', 'pending')}>Ask again</button></div>
        )}
        <p className="tw-rule"><b>Who approves</b>Owner and Admin: any request. Manager: requests from their own team. Sales: can only request. Finance, Member, Support and Viewer never see discount requests.</p>
      </div>
    </TeamShell>
  );
}

/* ------------------------------------------------------------------ */
/* Calendar                                                             */
/* ------------------------------------------------------------------ */

type Ev = { id: string; d: number; s: number; dur: number; k: 'client' | 'internal' | 'focus' | 'busy'; t: string; sub: string; place?: string; who?: string[]; note?: string; link?: [string, string, string]; conflict?: string };
const EVENTS: Ev[] = [
  { id: 'standup', d: 0, s: 10, dur: 0.5, k: 'internal', t: 'Team stand-up', sub: 'Office · weekly', place: 'Office 4, Blue Area · Islamabad · meeting room', who: ['Ayesha Khan', 'Sara Javed', 'Bilal Ahmed', 'Hamza Ali', 'Usman Tariq'], note: 'Repeats every Monday · 8 people invited' },
  { id: 'indus', d: 0, s: 14, dur: 1, k: 'client', t: 'Indus Textiles discovery', sub: 'Ahmed Raza · Zoom', place: 'Zoom · zoom.us/j/872 4410 3391', who: ['Ahmed Raza · Indus Textiles', 'Ayesha Khan', 'Bilal Ahmed'], link: ['Deal', 'ERP dashboard', '/deals'] },
  { id: 'focus', d: 0, s: 16, dur: 1.5, k: 'focus', t: 'Focus: ERP dashboard proposal', sub: 'Indus Textiles · no meetings', note: 'Focus time you blocked. Your booking link will not offer this slot.', link: ['Deal', 'ERP dashboard', '/deals'] },
  { id: 'kickoff', d: 1, s: 11, dur: 0.75, k: 'client', t: 'Kickoff: Crescent Clinics retainer', sub: 'Dr. Sana Mir · Google Meet', place: 'Google Meet · meet.google.com/wdn-kpqs-hra', who: ['Dr. Sana Mir · Crescent Clinics · Client Admin', 'Ali Raza · Crescent Clinics · Operations', 'Sara Javed'], link: ['Project', 'Crescent Clinics social media retainer', '/projects'] },
  { id: 'counter', d: 1, s: 12.5, dur: 0.5, k: 'focus', t: 'Countersign Crescent contract', sub: 'Task due 13:00', note: 'Signed by Dr. Sana Mir. Waiting for your countersignature since 08:05.', link: ['Contract', 'Crescent Clinics social media retainer', '/contracts'] },
  { id: 'margalla', d: 1, s: 15, dur: 0.5, k: 'client', t: 'Margalla Properties: proposal call', sub: 'Faisal Qureshi · Google Meet', place: 'Google Meet · meet.google.com/xpq-rmvw-kta', who: ['Faisal Qureshi · Director, Margalla Properties', 'Ayesha Khan'], link: ['Deal', 'Website redesign · PKR 1,850,000', '/deals'] },
  { id: 'zaitoon', d: 2, s: 12, dur: 1, k: 'client', t: 'Zaitoon Foods scope review', sub: 'Kamran Sheikh · Zoom', place: 'Zoom · zoom.us/j/815 2207 6614', who: ['Kamran Sheikh · CEO, Zaitoon Foods', 'Sara Javed', 'Usman Tariq'], link: ['Project', 'Zaitoon Foods ordering app', '/projects'] },
  { id: 'pipeline', d: 2, s: 12.5, dur: 0.75, k: 'internal', t: 'Pipeline review', sub: 'Bilal · Office', place: 'Office 4, Blue Area · Islamabad · meeting room', who: ['Ayesha Khan', 'Bilal Ahmed'], link: ['Deals', '18 open deals · Weighted PKR 9.4M', '/deals'], conflict: 'You are also in Zaitoon Foods scope review until 13:00.' },
  { id: 'review', d: 2, s: 16, dur: 0.75, k: 'internal', t: 'Design review: Crescent homepage', sub: 'Sara, Hamza · Office', place: 'Office 4, Blue Area · Islamabad · meeting room', who: ['Sara Javed', 'Hamza Ali', 'Ayesha Khan'], link: ['Project', 'Crescent Clinics website · 42% done · At risk, 2 days late', '/projects'] },
  { id: 'alnoor', d: 3, s: 10.5, dur: 1, k: 'client', t: 'Al Noor Dental: phase 2 terms', sub: 'Dr. Imran Shah · Google Meet', place: 'Google Meet · meet.google.com/hbt-zqne-vfo', who: ['Dr. Imran Shah · Al Noor Dental, Lahore', 'Ayesha Khan', 'Bilal Ahmed'], link: ['Deal', 'Mobile app phase 2 · PKR 3,100,000', '/deals'] },
  { id: 'investor', d: 3, s: 15, dur: 1, k: 'internal', t: 'Investor update', sub: 'Zain Malik · Office', place: 'Office 4, Blue Area · Islamabad · meeting room', who: ['Zain Malik · Investor', 'Ayesha Khan', 'Omar Farooq'], link: ['Report', 'November numbers · Revenue PKR 4.82M of 6.0M', '/dashboard'] },
  { id: 'desert', d: 4, s: 11, dur: 0.5, k: 'client', t: 'Desert Rose: brand refresh', sub: '10:00 in Dubai · Google Meet', place: 'Google Meet · meet.google.com/rsk-pmwa-jto', who: ['Layla Haddad · Desert Rose Interiors, Dubai', 'Ayesha Khan', 'Bilal Ahmed'], link: ['Deal', 'Brand refresh · AED 42,000 · 18% discount asked', '/deals'] },
  { id: 'jumuah', d: 4, s: 12.75, dur: 1.75, k: 'busy', t: 'Busy', sub: 'From Google Calendar', note: 'From your Google Calendar · repeats weekly. Details stay private; Coconut OS only sees that you are busy.' },
];
const ALLDAY: Record<number, Array<[string, string, string]>> = {
  1: [['task', 'Approve Desert Rose discount', '/approvals/discount'], ['rem', 'INV-0142 +7 sent', '/invoices']],
  2: [['ms', 'Al Noor app: store release', '/projects']],
  3: [['inv', 'INV-0145 Zaitoon · PKR 290,000', '/invoices']],
  4: [['ms', 'Crescent Design (moved from 28 Nov)', '/projects'], ['ms', 'Zaitoon app: new scope sign-off', '/projects'], ['inv', 'INV-0147 Desert Rose · AED 12,600', '/invoices']],
};
const KIND_LABEL = { client: 'Client meeting', internal: 'Internal meeting', focus: 'Focus time / task', busy: 'Busy (Google Calendar)' };

function Calendar() {
  const toast = useToast();
  const { viewOnly } = useTeam();
  const [sel, setSel] = useState('margalla');
  const [view, setView] = useState('Week');
  const ev = EVENTS.find((e) => e.id === sel)!;
  const H = 64, START = 8, END = 19;
  const hh = (x: number) => `${String(Math.floor(x)).padStart(2, '0')}:${String(Math.round((x % 1) * 60)).padStart(2, '0')}`;
  const dur = (d: number) => (d < 1 ? `${Math.round(d * 60)} min` : d === 1 ? '1 h' : `${Math.floor(d)} h${d % 1 ? ` ${Math.round((d % 1) * 60)} min` : ''}`);
  const days: Array<[string, number]> = [['Mon', 30], ['Tue', 1], ['Wed', 2], ['Thu', 3], ['Fri', 4], ['Sat', 5], ['Sun', 6]];
  const layout = useMemo(() => {
    const out: Record<string, { col: number; n: number }> = {};
    for (let d = 0; d < 7; d++) {
      const list = EVENTS.filter((e) => e.d === d).sort((a, b) => a.s - b.s);
      list.forEach((e) => {
        const overl = list.filter((o) => o !== e && o.s < e.s + e.dur && e.s < o.s + o.dur);
        out[e.id] = { col: overl.filter((o) => o.s < e.s).length ? 1 : 0, n: overl.length ? 2 : 1 };
      });
    }
    return out;
  }, []);
  return (
    <TeamShell active="calendar">
      <PageHeader title="Calendar" description="30 Nov – 6 Dec 2026 · GMT+5 Karachi" actions={
        <>
          <Button size="sm" onClick={() => toast.info('Already on this week.')}>Today</Button>
          <div className="tw-seg" role="group" aria-label="Calendar view">{['Month', 'Week', 'Day'].map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{v}</button>)}</div>
          {!viewOnly('calendar') && <><Button size="sm" onClick={() => toast.success('Booking link copied: coconutstudio.coconutos.app/book/ayesha')}>Booking link</Button><Button size="sm" variant="primary" onClick={() => toast.info('New meeting: pick people, time and place.')}>New meeting</Button></>}
        </>
      } />
      <div className="tw-cal">
        <div className="tw-cal__week" role="grid" aria-label="Week of 30 November to 6 December 2026">
          <div className="tw-cal__heads">
            <span />
            {days.map(([dow, num], i) => {
              const n = EVENTS.filter((e) => e.d === i && (e.k === 'client' || e.k === 'internal')).length;
              return <div key={dow} className={i === 1 ? 'tw-cal__head tw-cal__head--today' : i >= 5 ? 'tw-cal__head tw-cal__head--we' : 'tw-cal__head'}><small>{dow}</small><b>{num}</b><small>{n ? `${n} meeting${n > 1 ? 's' : ''}` : i >= 5 ? 'Weekend' : 'Free'}</small></div>;
            })}
          </div>
          <div className="tw-cal__allday">
            <small>All day</small>
            {days.map((_, i) => (
              <div key={i} className={i >= 5 ? 'tw-cal__ad tw-cal__head--we' : 'tw-cal__ad'}>
                {(ALLDAY[i] ?? []).slice(0, 2).map(([k, t, href]) => <a key={t} href={`#${href}`} className={`tw-chip tw-chip--${k}`} title={t}>{t}</a>)}
                {(ALLDAY[i] ?? []).length > 2 && <button type="button" className="tw-linkbtn" title={(ALLDAY[i] ?? []).slice(2).map((x) => x[1]).join('\n')}>+{(ALLDAY[i] ?? []).length - 2} more</button>}
              </div>
            ))}
          </div>
          <div className="tw-cal__body" style={{ height: (END - START) * H }}>
            <div className="tw-cal__hours">{Array.from({ length: END - START }, (_, i) => <small key={i} style={{ top: i * H }}>{hh(START + i)}</small>)}</div>
            {days.map((_, i) => (
              <div key={i} className={i >= 5 ? 'tw-cal__col tw-cal__head--we' : 'tw-cal__col'}>
                {Array.from({ length: END - START }, (_, h) => <i key={h} style={{ top: h * H }} />)}
                {i === 1 && <div className="tw-cal__now" style={{ top: (10 + 42 / 60 - START) * H }} aria-label="Now, 10:42" />}
                {EVENTS.filter((e) => e.d === i).map((e) => {
                  const l = layout[e.id];
                  return (
                    <button key={e.id} type="button" className={`tw-ev tw-ev--${e.k}${sel === e.id ? ' tw-ev--on' : ''}`} aria-pressed={sel === e.id}
                      style={{ top: (e.s - START) * H + 1, height: e.dur * H - 3, left: `${(l.col / l.n) * 100}%`, width: `${100 / l.n}%` }}
                      aria-label={`${e.t}, ${hh(e.s)} to ${hh(e.s + e.dur)}`} onClick={() => setSel(e.id)}>
                      <b>{hh(e.s)} {e.t}</b>{e.dur >= 0.75 && <small>{e.sub}</small>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <aside className="tw-col">
          <section className="tw-card">
            <Badge size="dense" tone={ev.k === 'client' ? 'success' : ev.k === 'internal' ? 'info' : 'neutral'}>{KIND_LABEL[ev.k]}</Badge>
            <h2 className="tw-cal__title">{ev.t}</h2>
            <p className="tw-small">{days[ev.d][0]} {days[ev.d][1]} {ev.d === 0 ? 'Nov' : 'Dec'} · {hh(ev.s)}–{hh(ev.s + ev.dur)} · {dur(ev.dur)}</p>
            {ev.conflict && <div className="tw-why"><b>Overlap.</b> {ev.conflict}</div>}
            {ev.place && <p className="tw-small"><b>{ev.place}</b></p>}
            {ev.who && <ul className="tw-who">{ev.who.map((w) => <li key={w}><span className="tw-av tw-av--sm">{w.split(' ').slice(0, 2).map((x) => x[0]).join('')}</span>{w}</li>)}</ul>}
            {ev.link && <p className="tw-small">Linked <a href={`#${ev.link[2]}`}>{ev.link[0]} · {ev.link[1]}</a></p>}
            {ev.note && <p className="tw-small">{ev.note}</p>}
            <div className="tw-item__actions">
              {ev.k === 'busy' ? <Button size="sm" onClick={() => toast.info('Opens Google Calendar.')}>Open in Google</Button> : ev.place?.includes('meet.') || ev.place?.includes('zoom') ? <Button size="sm" variant="primary" onClick={() => toast.info('Joining the call…')}>Join</Button> : null}
              {!viewOnly('calendar') && ev.k !== 'busy' && <Button size="sm" onClick={() => toast.info('Pick a new time; everyone is told.')}>Reschedule</Button>}
            </div>
          </section>
          <section className="tw-card">
            <div className="tw-card__head"><h2>Your booking link</h2></div>
            <code className="tw-code">coconutstudio.coconutos.app/book/ayesha</code>
            <p className="tw-small">20 min intro call · 45 min project review · Mon–Fri 10:00–17:00 · 15 min between meetings · never in quiet hours · 3 booked this week · adds a Google Meet link</p>
          </section>
          <p className="tw-small">Google Calendar connected · ayesha@coconutstudio.pk · synced 2 min ago</p>
        </aside>
      </div>
    </TeamShell>
  );
}

export const WORK_ROUTES: TeamRoutes = {
  today: () => <Today />,
  dashboard: () => <Dashboard />,
  approvals: ({ sub }) => <Approvals sub={sub} />,
  calendar: () => <Calendar />,
};

