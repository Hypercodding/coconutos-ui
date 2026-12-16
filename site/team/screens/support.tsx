'use client';
import { useMemo, useState } from 'react';
import { ArrowLeft, Copy, Paperclip, Plus, Star, X } from 'lucide-react';
import {
  AISuggestion, Alert, Avatar, Badge, BulkBar, Button, Card, CardHeader, Checkbox, DataTable, Dialog, Field, Input, KpiTile,
  Menu, MenuItem, PageHeader, Progress, SearchInput, SegmentedControl, Select, Sheet, Switch, TableToolbar, Textarea, useToast,
  type Role, type Tone,
} from '@coconutos/ui';
import { DocumentHeader, agencyColor, contrastRatio, textOnAgencyColor } from '@coconutos/ui/portal';
import type { TeamRoutes } from '../App';
import { NoAccess, ReadOnlyNote, TeamShell } from '../Shell';
import { useTeam } from '../store';

/* ------------------------------------------------------------------ data (design: Tickets) */

type Pri = 'Urgent' | 'High' | 'Normal' | 'Low';
type Status = 'New' | 'Open' | 'In progress' | 'Waiting on client' | 'Resolved' | 'Closed';
type Lvl = 'red' | 'amber' | 'ok' | 'paused' | 'done';
interface Ticket {
  id: string; pri: Pri; title: string; meta: string; client: string; contact: string;
  sla: string; slaNote: string; pct: number; lvl: Lvl; assignee: string; status: Status; tags: string[]; billing?: boolean;
}

const T = (id: string, pri: Pri, title: string, meta: string, client: string, contact: string, sla: string, slaNote: string, pct: number, lvl: Lvl, assignee: string, status: Status, tags: string[], billing = false): Ticket =>
  ({ id, pri, title, meta, client, contact, sla, slaNote, pct, lvl, assignee, status, tags, billing });

const TICKETS: Ticket[] = [
  T('T-0324', 'Urgent', 'Appointment reminders stopped sending', 'WhatsApp · 1 h 20 min ago', 'Al Noor Dental', 'Dr. Imran Shah', 'First reply 20 min late', 'Breached at 10:40', 100, 'red', 'Hina Raza', 'New', ['mine', 'risk']),
  T('T-0318', 'High', 'Checkout page shows an error', 'WhatsApp · Fri 27 Nov', 'Zaitoon Foods', 'Kamran Sheikh', 'Resolve in 6 h', '75% used · due today 17:00', 75, 'amber', 'Hina Raza', 'In progress', ['mine', 'risk']),
  T('T-0322', 'Normal', 'Need packaging files in AI format', 'Email · 40 min ago', 'Zaitoon Foods', 'Kamran Sheikh', 'First reply in 3 h 20 min', '17% used', 17, 'ok', 'Unassigned', 'New', ['un']),
  T('T-0323', 'Normal', 'Add Dr. Farah Naz to the doctors page', 'Portal · 1 h 55 min ago', 'Crescent Clinics', 'Ali Raza', 'First reply in 2 h 05 min', '48% used', 48, 'ok', 'Unassigned', 'New', ['un']),
  T('T-0319', 'High', 'Contact form emails go to spam', 'Portal · Mon 30 Nov', 'Crescent Clinics', 'Dr. Sana Mir', 'Resolve in 1 day 4 h', '50% used', 50, 'ok', 'Usman Tariq', 'In progress', []),
  T('T-0320', 'Normal', 'INV-0147 shows the wrong TRN', 'Billing · Email · Mon 30 Nov · moved from Nadia Iqbal (on leave 1–4 Dec)', 'Desert Rose Interiors', 'Layla Haddad', 'Resolve in 2 days', '33% used', 33, 'ok', 'Unassigned', 'Open', ['un'], true),
  T('T-0316', 'Normal', 'Staff app login code not arriving', 'WhatsApp · Thu 26 Nov', 'Al Noor Dental', 'Dr. Imran Shah', 'Paused · 1 day 2 h left', 'Waiting on client since 30 Nov', 58, 'paused', 'Hina Raza', 'Waiting on client', ['mine', 'wait']),
  T('T-0315', 'Normal', 'Update clinic timings on contact page', 'Portal · 25 Nov', 'Crescent Clinics', 'Ali Raza', 'Met', 'Resolved 30 Nov · closes 7 Dec', 100, 'done', 'Hamza Ali', 'Resolved', []),
  T('T-0312', 'Low', 'Logo file for the printer', 'Email · 19 Nov', 'Zaitoon Foods', 'Kamran Sheikh', 'Met', 'Closed 24 Nov', 100, 'done', 'Hina Raza', 'Closed', []),
];

/** Bilal (Sales) owns these clients (design: TicketPage role variants, TodaySales). */
const SALES_CLIENTS = ['Zaitoon Foods', 'Desert Rose Interiors'];

const PRI_TONE: Record<Pri, Tone> = { Urgent: 'danger', High: 'warning', Normal: 'neutral', Low: 'neutral' };
const STATUS_TONE: Record<Status, Tone> = { New: 'info', Open: 'info', 'In progress': 'info', 'Waiting on client': 'neutral', Resolved: 'success', Closed: 'neutral' };

/** Tickets a role can see at all (design: "Who sees what"). */
function visibleTo(role: Role, name: string, t: Ticket) {
  if (role === 'member') return t.assignee === name;
  if (role === 'sales') return SALES_CLIENTS.includes(t.client);
  if (role === 'finance') return !!t.billing;
  return true;
}
const canBulk = (role: Role) => role === 'owner' || role === 'admin' || role === 'support' || role === 'manager';

function useTickets() {
  const { get } = useTeam();
  const resolved = get<string>('ticket.checkout', 'open') === 'resolved';
  const overrides = get<Record<string, Partial<Ticket>>>('tickets.edits', {});
  return TICKETS.map((t) => {
    let r: Ticket = { ...t, ...(overrides[t.id] ?? {}) };
    if (t.id === 'T-0318') {
      r = resolved
        ? { ...r, status: 'Resolved', sla: 'Met', slaNote: 'Resolved today · closes 8 Dec', lvl: 'done', pct: 100 }
        : r.status === 'Resolved' ? { ...r, status: 'In progress' } : r;
    }
    return r;
  });
}

function useEditTickets() {
  const { get, put } = useTeam();
  return (ids: string[], patch: Partial<Ticket>) => {
    const next = { ...get<Record<string, Partial<Ticket>>>('tickets.edits', {}) };
    ids.forEach((id) => { next[id] = { ...(next[id] ?? {}), ...patch }; });
    put('tickets.edits', next);
    if (ids.includes('T-0318') && patch.status) put('ticket.checkout', patch.status === 'Resolved' ? 'resolved' : 'open');
  };
}

/* ------------------------------------------------------------------ tickets list */

function SlaCell({ t }: { t: Ticket }) {
  return (
    <div className="tu-sla">
      <span className={`tu-sla__main tu-sla--${t.lvl}`}>{t.sla}</span>
      <span className="tu-sla__bar" role="img" aria-label={`${t.pct}% of SLA used`}><i className={`tu-sla__fill tu-sla__fill--${t.lvl}`} style={{ width: `${t.pct}%` }} /></span>
      <span className="tu-muted">{t.slaNote}</span>
    </div>
  );
}

const VIEWS: Array<[string, string]> = [['mine', 'Mine'], ['un', 'Unassigned'], ['risk', 'SLA at risk'], ['wait', 'Waiting on client'], ['all', 'All']];

function Tickets() {
  const { role, person, go, viewOnly } = useTeam();
  const toast = useToast();
  const edit = useEditTickets();
  const all = useTickets().filter((t) => visibleTo(role, person.name, t));
  const bulk = canBulk(role);
  const readOnly = viewOnly('tickets');
  const [view, setView] = useState(role === 'support' ? 'mine' : 'all');
  const [q, setQ] = useState('');
  const [pri, setPri] = useState('any');
  const [client, setClient] = useState('all');
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [newOpen, setNewOpen] = useState(false);

  const mine = (t: Ticket) => t.assignee === person.name;
  const tagged = (t: Ticket, v: string) =>
    v === 'all' ? true : v === 'mine' ? mine(t) && t.status !== 'Resolved' && t.status !== 'Closed' : v === 'un' ? t.assignee === 'Unassigned' : v === 'risk' ? t.lvl === 'red' || t.lvl === 'amber'
      : v === 'wait' ? t.status === 'Waiting on client' : v === 'open' ? t.status !== 'Resolved' && t.status !== 'Closed'
        : v === 'breached' ? t.lvl === 'red' : v === 'atrisk' ? t.lvl === 'amber' : true;
  const rows = all.filter((t) => tagged(t, view))
    .filter((t) => pri === 'any' || t.pri === pri)
    .filter((t) => client === 'all' || t.client === client)
    .filter((t) => !q || `${t.title} ${t.id} ${t.client} ${t.contact}`.toLowerCase().includes(q.toLowerCase()));

  const open = all.filter((t) => tagged(t, 'open'));
  const breached = all.filter((t) => t.lvl === 'red');
  const atRisk = all.filter((t) => t.lvl === 'amber');
  const pick = (v: string) => () => setView(view === v ? 'all' : v);
  const tabKey = view === 'breached' || view === 'atrisk' ? 'risk' : view;
  const ids = Array.from(sel);
  const done = (msg: string) => { setSel(new Set()); toast.success(msg); };
  const assign = (who: string) => { edit(ids, { assignee: who, tags: [] }); done(`${ids.length} ${ids.length === 1 ? 'ticket' : 'tickets'} assigned to ${who}`); };

  const leaveNote = role === 'support' || role === 'owner' || role === 'admin' || role === 'manager';
  const scope: Partial<Record<Role, string>> = {
    member: 'Tickets assigned to you. You can reply, add notes and resolve them.',
    sales: 'Tickets of your own clients: Zaitoon Foods and Desert Rose Interiors. You can reply and add internal notes.',
    finance: 'Billing tickets only. You can reply on them.',
    viewer: 'Read only.',
  };
  const mineOpen = open.filter(mine).length;

  return (
    <TeamShell active="tickets"><div className="tu-page">
      <PageHeader
        title="Tickets"
        description="First reply within 4 working hours (urgent 1 h) · resolve within 3 working days · working hours 09:00–17:00"
        actions={!readOnly && role !== 'finance' ? <Button variant="primary" leadingIcon={<Plus />} onClick={() => setNewOpen(true)}>New ticket</Button> : undefined}
      />
      {scope[role] && <ReadOnlyNote>{scope[role]}</ReadOnlyNote>}
      <div className="tu-tiles" role="group" aria-label="Queue health, select a tile to filter">
        <KpiTile variant="compact" label="Open" value={String(open.length)} note={`${mineOpen} assigned to you`} progress={open.length ? Math.round((mineOpen / open.length) * 100) : 0} progressText={`${mineOpen} of ${open.length} open tickets are yours`} filter selected={view === 'open'} onClick={pick('open')} />
        <KpiTile variant="compact" label="SLA breached" value={String(breached.length)} tone={breached.length ? 'danger' : 'default'} note={breached.length ? 'T-0324 first reply, 20 min late' : 'None right now'} progress={breached.length ? 100 : 0} progressText="SLA time used up" filter selected={view === 'breached'} onClick={pick('breached')} />
        <KpiTile variant="compact" label="At risk (over 75%)" value={String(atRisk.length)} tone={atRisk.length ? 'warn' : 'default'} note={atRisk.length ? 'T-0318 checkout error' : 'None right now'} progress={atRisk.length ? 75 : 0} progressText="75% of SLA time used" filter selected={view === 'atrisk'} onClick={pick('atrisk')} />
        <KpiTile variant="compact" label="First reply, 30 days" value="1 h 12 min" note="94% inside SLA · target 4 working hours" progress={94} progressText="94% of first replies inside SLA" />
      </div>

      {leaveNote && (
        <div className="tu-leave">
          <Avatar name="Nadia Iqbal" size={32} tone="amber" />
          <p>Nadia Iqbal is on leave 1–4 Dec. Her open billing ticket T-0320 moved to the team queue at 09:00 today, with its SLA timer still running. New billing tickets suggest her cover, Ayesha Khan. She can&apos;t be picked as an assignee until she is back.</p>
          <Button size="sm" onClick={() => setView('un')}>Show team queue</Button>
        </div>
      )}

      <div className="tu-views" role="group" aria-label="Views">
        {VIEWS.map(([k, label]) => (
          <button key={k} type="button" className="tu-pill" aria-pressed={tabKey === k} onClick={() => setView(k)}>
            {label} · {all.filter((t) => tagged(t, k)).length}
          </button>
        ))}
      </div>

      <DataTable<Ticket>
        label="Ticket queue"
        rows={rows}
        getRowId={(r) => r.id}
        selectable={bulk}
        selected={sel}
        onSelectedChange={setSel}
        rowLabel={(r) => `Select ${r.id}`}
        pinFirstColumn
        onRowClick={(r) => go(`/tickets/${r.id}`)}
        toolbar={
          <TableToolbar>
            <SearchInput aria-label="Search tickets" placeholder="Search tickets" size="sm" value={q} onValueChange={setQ} />
            <div className="tu-filter"><Select aria-label="Priority" value={pri} onValueChange={setPri} options={[{ value: 'any', label: 'Any priority' }, ...(['Urgent', 'High', 'Normal', 'Low'] as const).map((p) => ({ value: p, label: p }))]} /></div>
            <div className="tu-filter"><Select aria-label="Client" value={client} onValueChange={setClient} options={[{ value: 'all', label: 'All clients' }, ...['Zaitoon Foods', 'Al Noor Dental', 'Crescent Clinics', 'Desert Rose Interiors'].map((c) => ({ value: c, label: c }))]} /></div>
          </TableToolbar>
        }
        bulkBar={bulk && sel.size > 0 ? (
          <BulkBar
            count={sel.size}
            summary={`${sel.size} ${sel.size === 1 ? 'ticket' : 'tickets'} selected`}
            onClear={() => setSel(new Set())}
            actions={
              <>
                <Menu label="Assign selected tickets" trigger={<Button size="sm">Assign to ▾</Button>}>
                  <MenuItem onSelect={() => assign('Hina Raza')} description="3 open tickets">{role === 'support' ? 'Hina Raza (you)' : 'Hina Raza'}</MenuItem>
                  <MenuItem onSelect={() => assign('Usman Tariq')} description="1 open ticket">Usman Tariq</MenuItem>
                  <MenuItem disabled description="On leave 1–4 Dec · cover: Ayesha Khan">Nadia Iqbal</MenuItem>
                  <MenuItem onSelect={() => assign('Hamza Ali')} description="0 open tickets">Hamza Ali</MenuItem>
                  <MenuItem onSelect={() => assign('Sara Javed')} description="0 open tickets">Sara Javed</MenuItem>
                </Menu>
                <Menu label="Set priority" trigger={<Button size="sm">Priority</Button>}>
                  {(['Urgent', 'High', 'Normal', 'Low'] as const).map((p) => (
                    <MenuItem key={p} onSelect={() => { edit(ids, { pri: p }); done(`Priority set to ${p}`); }}>{p}</MenuItem>
                  ))}
                </Menu>
                <Button size="sm" disabled={sel.size < 2} onClick={() => done(`${ids.length} tickets merged into ${ids[0]}`)}>Merge</Button>
                <Button size="sm" onClick={() => { edit(ids, { status: 'Resolved', lvl: 'done', sla: 'Met', slaNote: 'Resolved today · closes 8 Dec', pct: 100 }); done(`${ids.length} ${ids.length === 1 ? 'ticket' : 'tickets'} resolved`); }}>Resolve</Button>
              </>
            }
          />
        ) : undefined}
        empty={<div className="tu-empty"><strong>Nothing here</strong><span>No tickets in this view right now.</span></div>}
        columns={[
          { key: 'pri', header: 'Priority', cell: (r) => <Badge size="dense" tone={PRI_TONE[r.pri]}>{r.pri}</Badge> },
          { key: 'title', header: 'Ticket', width: 320, cell: (r) => (
            <div className="tu-cell"><a href={`#/tickets/${r.id}`} onClick={(e) => e.stopPropagation()}>{r.title}</a><span className="tu-muted">{r.id} · {r.meta}</span></div>
          ) },
          { key: 'client', header: 'Client', width: 170, cell: (r) => <div className="tu-cell"><span>{r.client}</span><span className="tu-muted">{r.contact}</span></div> },
          { key: 'sla', header: 'SLA ↑', cell: (r) => <SlaCell t={r} /> },
          { key: 'assignee', header: 'Assignee', cell: (r) => r.assignee === 'Unassigned' ? <span className="tu-unassigned">Unassigned</span> : <span className="tu-assignee"><Avatar name={r.assignee} size={24} tone="green" />{r.assignee}</span> },
          { key: 'status', header: 'Status', cell: (r) => <Badge size="dense" tone={STATUS_TONE[r.status]}>{r.status}</Badge> },
        ]}
      />
      <p className="tu-legend"><span><i className="tu-dot tu-dot--red" />Red: SLA breached</span><span><i className="tu-dot tu-dot--amber" />Amber: over 75% of SLA used</span><span>Timers pause while waiting on the client and outside working hours.</span></p>
      {role === 'support' && <ReadOnlyNote>Support view: other people&apos;s workload is hidden. Only open ticket counts and leave show. Owner, Admin and Managers also see each person&apos;s load.</ReadOnlyNote>}
      <ReadOnlyNote>Who sees what: Support, Owner and Admin see every ticket and can bulk assign. Managers see their team&apos;s. Members see tickets assigned to them and reply on those. Finance sees and replies on billing tickets. Sales see tickets of their own clients and can reply and add internal notes there, but cannot assign, merge or resolve. Viewers read only. No bulk actions for Sales, Members, Finance or Viewers.</ReadOnlyNote>

      <NewTicketSheet open={newOpen} onOpenChange={setNewOpen} />
    </div></TeamShell>
  );
}

function NewTicketSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const toast = useToast();
  const { role } = useTeam();
  const [subject, setSubject] = useState('');
  const clients = role === 'sales' ? SALES_CLIENTS : ['Zaitoon Foods', 'Al Noor Dental', 'Crescent Clinics', 'Desert Rose Interiors'];
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="New ticket"
      description="Log a request a client made by phone or in person. The SLA timer starts now."
      footer={<><Button variant="quiet" onClick={() => onOpenChange(false)}>Cancel</Button><Button variant="primary" disabled={!subject.trim()} onClick={() => { onOpenChange(false); setSubject(''); toast.success('T-0326 created and added to the Unassigned view'); }}>Create ticket</Button></>}
    >
      <div className="tu-form">
        <Field label="Client"><Select defaultValue={clients[0]} options={clients.map((c) => ({ value: c, label: c }))} /></Field>
        <Field label="Subject"><Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What is the problem?" /></Field>
        <Field label="Priority" hint="Urgent: first reply within 1 h"><Select defaultValue="Normal" options={['Urgent', 'High', 'Normal', 'Low'].map((p) => ({ value: p, label: p }))} /></Field>
        <Field label="Category"><Select defaultValue="Question" options={['Bug', 'Question', 'Billing'].map((p) => ({ value: p, label: p }))} /></Field>
        <Field label="What the client said" optional><Textarea rows={4} /></Field>
      </div>
    </Sheet>
  );
}

/* ------------------------------------------------------------------ ticket page (design: TicketPage) */

type Msg = { kind: 'client' | 'staff' | 'note' | 'system'; who?: string; via?: string; when: string; text: string; file?: string };

const T0318_MSGS: Msg[] = [
  { kind: 'client', who: 'Kamran Sheikh', via: 'WhatsApp', when: 'Fri 27 Nov 09:05', text: 'Salam, customers say the checkout page shows "Something went wrong" when they pay by card. Cash on delivery works. Screenshot attached.', file: 'checkout-error.jpg' },
  { kind: 'system', when: 'Fri 27 Nov 09:06', text: 'AI set category Bug, priority High, linked to Zaitoon Foods ordering app' },
  { kind: 'staff', who: 'Hina Raza', via: 'WhatsApp', when: 'Fri 27 Nov 10:20', text: 'Thank you Kamran sahib, we can see the error and our developer is checking it now. We will update you by end of day.' },
  { kind: 'note', who: 'Hina Raza', via: 'note', when: 'Fri 27 Nov 10:24', text: '@Usman Tariq card payments fail since the gateway update on 26 Nov. Is the callback still pointing to staging?' },
  { kind: 'note', who: 'Usman Tariq', via: 'note', when: 'Fri 27 Nov 15:40', text: 'Confirmed. The fix needs new API keys from Zaitoon’s gateway account. Created task "Fix card payment callback".' },
  { kind: 'staff', who: 'Hina Raza', via: 'WhatsApp', when: 'Mon 30 Nov 11:05', text: 'Kamran sahib, the fix is ready. We need the new API keys from your payment gateway dashboard. Please share them through this secure link, not on WhatsApp.' },
  { kind: 'client', who: 'Kamran Sheikh', via: 'WhatsApp', when: 'Today 09:48', text: 'Shared the keys through the link. Also the checkout is slow on phones, can you fix that too?' },
];
const AI_REPLY = 'Thank you Kamran sahib, we have the keys. Usman is applying the fix today and we will confirm by 16:00. For the slow checkout on phones, we will open a separate request and share what it involves before any work starts.';

function Message({ m }: { m: Msg }) {
  if (m.kind === 'system') return <li className="tu-msg-system">{m.text} · {m.when}</li>;
  const tag = m.kind === 'client' ? 'Client' : m.kind === 'note' ? 'Internal note · client can’t see' : 'Reply to client';
  return (
    <li className={`tu-msg tu-msg--${m.kind}`}>
      <Avatar name={m.who ?? ''} size={32} tone={m.kind === 'client' ? 'neutral' : 'green'} />
      <div className="tu-msg__body">
        <div className="tu-msg__head">
          <strong>{m.who}</strong><span className="tu-muted">· {m.via}</span>
          <span className={m.kind === 'note' ? 'tu-msg__tag tu-msg__tag--note' : 'tu-msg__tag'}>{tag}</span>
          <span className="tu-muted tu-msg__when">{m.when}</span>
        </div>
        <p>{m.text}</p>
        {m.file && <a className="tu-file" href="#" onClick={(e) => e.preventDefault()}><b>JPG</b>{m.file}</a>}
      </div>
    </li>
  );
}

function TicketPage({ id }: { id: string }) {
  const { role, person, viewOnly } = useTeam();
  const toast = useToast();
  const edit = useEditTickets();
  const t = useTickets().find((x) => x.id === id);
  const [mode, setMode] = useState<'reply' | 'note'>('reply');
  const [text, setText] = useState('');
  const [via, setVia] = useState('whatsapp');
  const [extra, setExtra] = useState<Msg[]>([]);
  const [aiOpen, setAiOpen] = useState(true);
  const [rate, setRate] = useState(true);
  const [resolution, setResolution] = useState('Card payments work again. The payment gateway now uses your new keys. We tested 3 orders on 1 Dec.');
  const [category, setCategory] = useState('Bug');

  if (!t || !visibleTo(role, person.name, t)) return <NoAccess path={`/tickets/${id}`} />;

  const isCheckout = t.id === 'T-0318';
  const resolved = t.status === 'Resolved' || t.status === 'Closed';
  const ownClient = role === 'sales' && SALES_CLIENTS.includes(t.client);
  const canCompose = !viewOnly('tickets') && t.status !== 'Closed' && (role !== 'sales' || ownClient);
  const canManage = canCompose && role !== 'sales' && role !== 'finance';
  const canAssign = canManage && role !== 'member';
  const first = t.contact.startsWith('Dr.') ? t.contact : t.contact.split(' ')[0];
  const msgs: Msg[] = isCheckout ? T0318_MSGS : [{ kind: 'client', who: t.contact, via: t.meta.split(' · ')[0], when: t.meta.split(' · ')[1] ?? '', text: `${t.title}.` }];

  const setStatus = (s: Status) => edit([t.id], { status: s, ...(s === 'Resolved' ? { lvl: 'done' as Lvl, sla: 'Met', slaNote: 'Resolved today · closes 8 Dec', pct: 100 } : {}) });
  const send = (wait: boolean) => {
    const body = text.trim();
    if (!body) return;
    setExtra((x) => [...x, { kind: mode === 'reply' ? 'staff' : 'note', who: person.name, via: mode === 'note' ? 'note' : via === 'whatsapp' ? 'WhatsApp' : via === 'email' ? 'Email' : 'Portal', when: 'Just now', text: body }]);
    setText('');
    if (wait) { setStatus('Waiting on client'); toast.success(`Sent. Waiting on ${first}: the SLA timer is paused.`); }
    else toast.success(mode === 'reply' ? `Sent to ${t.contact}` : 'Note added. Only your team sees it.');
  };
  const resolve = () => {
    setStatus('Resolved');
    setExtra((x) => [...x, { kind: 'system', when: 'Just now', text: `Resolved by ${person.name}${rate ? ` · ${first} was asked to rate the help` : ''}` }]);
    toast.undo('Ticket resolved. It closes by itself on 8 Dec.', () => setStatus('In progress'));
  };

  const slaPill = resolved ? <Badge tone="success">Resolved · closes 8 Dec</Badge>
    : t.status === 'Waiting on client' ? <Badge tone="neutral">Waiting on client · timer paused</Badge>
      : <Badge tone={t.lvl === 'red' ? 'danger' : t.lvl === 'amber' ? 'warning' : 'neutral'}>{isCheckout ? 'SLA 75% used · resolve by today 17:00' : `SLA ${t.pct}% used`}</Badge>;

  return (
    <TeamShell active="tickets"><div className="tu-page">
      <nav aria-label="Breadcrumb" className="tu-crumb"><a href="#/tickets"><ArrowLeft aria-hidden="true" /> Tickets</a> <span aria-hidden="true">/</span> {t.id}</nav>
      <PageHeader
        title={t.title}
        description={
          <span className="tu-headline">
            <Badge tone="neutral">{t.id}</Badge><Badge tone={PRI_TONE[t.pri]}>{t.pri}</Badge><Badge tone={STATUS_TONE[t.status]}>{t.status}</Badge>{slaPill}
            <span>{t.client} · opened by {t.contact} {isCheckout ? 'on WhatsApp, Fri 27 Nov 09:05' : `· ${t.meta}`}</span>
          </span>
        }
        actions={canManage ? (
          <>
            {canAssign && <Button onClick={() => toast.success('Pick a ticket to merge this one into.')}>Merge</Button>}
            {canAssign && <Button onClick={() => toast.success('A new task opens in the linked project.')}>Create task</Button>}
            {canAssign && <Button onClick={() => toast.success('Change request drafted on Zaitoon Foods ordering app.')}>Convert to change request</Button>}
            {!resolved && <Button variant="primary" onClick={() => document.getElementById('tu-resolve')?.scrollIntoView({ behavior: 'smooth' })}>Resolve</Button>}
            {resolved && <Button onClick={() => { setStatus('In progress'); toast.success('Reopened. The SLA restarts with a fresh 3 working days.'); }}>Reopen</Button>}
          </>
        ) : undefined}
      />
      {role === 'sales' && !ownClient && <ReadOnlyNote>Read only: this ticket is not one of your clients.</ReadOnlyNote>}
      {ownClient && <ReadOnlyNote>You own {t.client}: you can reply and add internal notes. Merge, Create task, Convert, Resolve, priority and assignee stay with Support.</ReadOnlyNote>}
      {role === 'viewer' && <ReadOnlyNote>Read only, nothing editable, no composers.</ReadOnlyNote>}
      {resolved && (
        <Alert tone="success" title={t.status === 'Closed' ? 'Closed · read only' : 'Resolved · closes 8 Dec'}>
          {isCheckout ? `${resolution} ` : ''}{t.status === 'Closed' ? `A new message from ${first} opens a new ticket linked to this one.` : 'Replies are still allowed. The client can reopen with one tap.'}
        </Alert>
      )}

      <div className="tu-ticket">
        <div className="tu-ticket__main">
          <Card variant="flush">
            <ul className="tu-conv" aria-label="Conversation">
              {[...msgs, ...extra].map((m, i) => <Message key={i} m={m} />)}
            </ul>
          </Card>

          {isCheckout && aiOpen && canCompose && !resolved && (
            <AISuggestion
              eyebrow="AI triage and suggested reply"
              actions={
                <>
                  <Button variant="ai" size="sm" onClick={() => { setMode('reply'); setText(AI_REPLY); }}>Use this reply</Button>
                  {canManage && <Button size="sm" onClick={() => toast.success('T-0326 "Checkout is slow on phones" created for Zaitoon Foods')}>Split into new ticket</Button>}
                  <Button variant="quiet" size="sm" onClick={() => setAiOpen(false)}>Dismiss</Button>
                </>
              }
            >
              <p className="tu-muted">From this ticket and the linked project · AI never sends on its own</p>
              <p>Kamran sent the gateway keys through the secure link at 09:48. Usman&apos;s fix can go live today, inside the SLA.</p>
              <p>New request inside the reply: &quot;checkout is slow on phones&quot; is not part of this bug. Suggest a separate ticket or a change request on Zaitoon Foods ordering app.</p>
              <p>Tone: polite, short. Kamran usually replies in English on WhatsApp.</p>
              <blockquote className="tu-ai-reply">{AI_REPLY}</blockquote>
            </AISuggestion>
          )}

          {canCompose && (
            <Card className={mode === 'note' ? 'tu-composer tu-composer--note' : 'tu-composer'} aria-label="Composer">
              <SegmentedControl aria-label="Message type" value={mode} onValueChange={(v) => setMode(v as 'reply' | 'note')} options={[{ value: 'reply', label: 'Reply to client' }, { value: 'note', label: 'Internal note' }]} />
              <p className={mode === 'note' ? 'tu-hint tu-hint--note' : 'tu-hint'}>{mode === 'reply' ? `${first} will see this on WhatsApp and in the portal` : 'Only your team sees this · @ to mention'}</p>
              <Field label={mode === 'reply' ? `Reply to ${t.contact}` : 'Internal note'}>
                <Textarea autoGrow rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={mode === 'note' ? '@Usman Tariq keys are in the vault. Can you deploy before 16:00?' : undefined} />
              </Field>
              <div className="tu-composer__bar">
                <Button variant="dashed" size="sm" leadingIcon={<Paperclip />} onClick={() => toast.success('Attach a file up to 25 MB')}>Attach</Button>
                {mode === 'reply' && (
                  <div className="tu-composer__via">
                    <Select aria-label="Send through" value={via} onValueChange={setVia} options={[{ value: 'whatsapp', label: `WhatsApp, where ${first} wrote` }, { value: 'email', label: 'Email' }, { value: 'portal', label: 'Portal only' }]} />
                  </div>
                )}
                <span className="tu-grow" />
                {mode === 'reply' && canManage && <Button disabled={!text.trim()} onClick={() => send(true)}>Send and wait on client</Button>}
                <Button variant="primary" disabled={!text.trim()} onClick={() => send(false)}>{mode === 'reply' ? 'Send reply' : 'Add note'}</Button>
              </div>
            </Card>
          )}

          {canManage && !resolved && (
            <Card variant="panel" id="tu-resolve">
              <CardHeader title="Resolve with a note" />
              <div className="tu-form">
                <Field label={`Resolution, sent to ${first}`}><Textarea rows={3} value={resolution} onChange={(e) => setResolution(e.target.value)} /></Field>
                <Checkbox checked={rate} onCheckedChange={(v) => setRate(v === true)} label={`Ask ${first} to rate the help`} />
                <div><Button variant="primary" onClick={resolve}>Resolve ticket</Button></div>
                <p className="tu-muted">Closes by itself 7 days after resolving. {first} can reopen it until then.</p>
              </div>
            </Card>
          )}
        </div>

        <aside className="tu-ticket__side">
          <Card variant="panel">
            <CardHeader title="SLA timers" level={3} />
            <div className="tu-stack">
              <Progress value={100} warnAt={null} label="First reply · 4 working h" valueText="Met in 1 h 15 min" aria-label="First reply met" />
              <Progress value={resolved ? 100 : t.pct} warnAt={null} tone={resolved ? 'normal' : t.lvl === 'red' ? 'danger' : t.lvl === 'amber' ? 'warning' : 'normal'} label="Resolve · 3 working days" valueText={resolved ? 'Met' : isCheckout ? '6 h left · 75%' : `${t.pct}%`} aria-label={`${resolved ? 100 : t.pct}% of resolution time used`} />
              <p className="tu-muted">Due today 17:00 · pauses while waiting on the client. At 75% it turned amber and you were alerted. At 100% it turns red and Sara Javed (Manager) is told once.</p>
            </div>
          </Card>
          <Card variant="panel">
            <CardHeader title="Details" level={3} />
            <div className="tu-form">
              <Field label="Status">
                <Select value={t.status === 'New' || t.status === 'Open' ? 'In progress' : t.status} readOnly={!canManage}
                  onValueChange={(v) => { setStatus(v as Status); toast.success(`Status set to ${v}`); }}
                  options={(t.status === 'Closed' ? ['Closed'] : ['In progress', 'Waiting on client', 'Resolved']).map((s) => ({ value: s, label: s }))} />
              </Field>
              <Field label="Priority">
                <Select value={t.pri} readOnly={!canAssign} onValueChange={(v) => { edit([t.id], { pri: v as Pri }); toast.success(`Priority set to ${v}`); }} options={['High', 'Urgent', 'Normal', 'Low'].map((s) => ({ value: s, label: s }))} />
              </Field>
              <Field label="Category"><Select value={category} readOnly={!canAssign} onValueChange={setCategory} options={['Bug', 'Question', 'Billing'].map((s) => ({ value: s, label: s }))} /></Field>
              <Field label="Assignee">
                <Select value={t.assignee} readOnly={!canAssign} onValueChange={(v) => { edit([t.id], { assignee: v }); toast.success(`Assigned to ${v}`); }}
                  options={[
                    { value: 'Hina Raza', label: role === 'support' ? 'Hina Raza (you)' : 'Hina Raza' },
                    { value: 'Usman Tariq', label: 'Usman Tariq' },
                    { value: 'Nadia Iqbal', label: 'Nadia Iqbal · on leave 1–4 Dec', disabled: true },
                    { value: 'Hamza Ali', label: 'Hamza Ali' },
                    { value: 'Unassigned', label: 'Unassigned' },
                  ]} />
              </Field>
            </div>
            <dl className="tu-dl">
              <dt>Client</dt><dd>{t.client}{isCheckout ? ' · health 48' : ''}<span className="tu-muted">{isCheckout ? 'Kamran Sheikh, CEO · +92 321 555 0187' : t.contact}</span></dd>
              {isCheckout && (
                <>
                  <dt>Linked project</dt><dd><a href="#/projects">Zaitoon Foods ordering app</a><span className="tu-muted">Off track · scope change</span></dd>
                  <dt>Linked task</dt><dd><a href="#/my-work">Fix card payment callback</a><span className="tu-muted">Usman Tariq · In progress · due today</span></dd>
                  <dt>Related invoices</dt><dd><span>INV-0139 · hosting <Badge size="dense" tone="danger">Overdue · payment claimed</Badge></span>{role === 'support' && <span className="tu-muted">Support sees number and status only. Amounts and lines stay with Finance.</span>}</dd>
                  <dt>Related files</dt>
                  <dd>
                    <a className="tu-file" href="#" onClick={(e) => e.preventDefault()}><b>JPG</b>checkout-error.jpg</a><span className="tu-muted">From Kamran on WhatsApp · 27 Nov</span>
                    <a className="tu-file" href="#" onClick={(e) => e.preventDefault()}><b>PDF</b>Payment gateway set-up notes</a><span className="tu-muted">Project file · Internal</span>
                  </dd>
                </>
              )}
            </dl>
          </Card>
          {isCheckout && (
            <AISuggestion eyebrow="AI summary">
              Card checkout fails since 27 Nov because the gateway keys expired. Kamran sent new keys today; Usman&apos;s fix is due today. Open side request: slow checkout on phones. Hosting invoice INV-0139 is overdue, so payment reminders are paused while this ticket is open.
            </AISuggestion>
          )}
        </aside>
      </div>
    </div></TeamShell>
  );
}

/* ------------------------------------------------------------------ reports (design: Reports) */

type Rep = [name: string, desc: string, last: string, starred?: boolean, restricted?: string, scheduled?: boolean];
const LIB: Array<{ label: string; note: string; items: Rep[] }> = [
  { label: 'Sales', note: 'Leads, deals and quotes', items: [
    ['Pipeline by stage', 'Open deals and weighted value by stage and owner', 'Opened today', true],
    ['Win rate and lost reasons', 'Won vs lost over 90 days, with the reasons people chose', '2 days ago'],
    ['Lead sources and reply time', 'Where leads come from and how fast we answer them', '28 Nov'],
    ['Quotes sent and accepted', 'Quote views, acceptance rate, average discount', '25 Nov'],
    ['Sales by person', 'Won value against each person’s target', '1 Dec', true],
    ['Sales cycle length', 'Days from first contact to won, by source, service and person', '24 Nov'],
  ] },
  { label: 'Money', note: 'Invoices, payments and costs', items: [
    ['Revenue by client', 'Invoiced revenue before tax, grouped by client', 'Opened today', true, '', true],
    ['Revenue by month vs target', 'Monthly revenue against the 6.0M target', '30 Nov'],
    ['Receivables ageing', 'Who owes what, by how late it is', '1 Dec', false, '', true],
    ['Cash collected', 'Payments received by week and method', '29 Nov'],
    ['Profit by project', 'Budget, cost and margin for each project', '27 Nov', false, 'Owner, Admin, Finance'],
    ['Profit by client', 'Revenue, cost and margin for each client over 12 months', '30 Nov', false, 'Owner, Admin, Finance'],
    ['Expenses by category', 'Approved expenses, billable and not billable', '20 Nov', false, 'Owner, Admin, Finance'],
    ['Sales tax summary', '16% sales tax charged, by month, for filing', '10 Nov', false, 'Owner, Admin, Finance'],
  ] },
  { label: 'Delivery', note: 'Projects, milestones and change requests', items: [
    ['Project health', 'On track, at risk and off track, with reasons', 'Opened today'],
    ['Budget vs actual hours', 'Planned against logged hours for each project', '30 Nov'],
    ['Milestones due', 'Milestones in the next 30 days and late ones', '1 Dec'],
    ['Change requests', 'Requested, approved and declined, with value and days added', '22 Nov'],
    ['Utilisation', 'Logged and planned hours against capacity, by person', '1 Dec', true],
    ['Time by person and project', 'Every time entry, billable and not', '28 Nov'],
    ['Leave and capacity', 'Who is away and the hours it removes', '18 Nov'],
  ] },
  { label: 'Support', note: 'Tickets and client satisfaction', items: [
    ['Tickets and SLA', 'Open tickets by priority, SLA met and missed', '1 Dec'],
    ['First reply and resolve time', 'Median times against the 4 h and 3 day targets', '26 Nov'],
    ['Client ratings', 'Ratings after tickets close, by client', '15 Nov'],
  ] },
  { label: 'AI', note: 'Drafts and credits', items: [
    ['AI drafts used', 'Drafts created, sent as written, edited first or thrown away, by type and person', '1 Dec'],
    ['AI credits by feature', 'Credits used by daily brief, drafts, Ask AI, import and summaries, against the plan', '1 Dec', false, 'Owner, Admin'],
  ] },
];
const REPORT_ROLES: Array<{ r: string; sees: string; exp: string }> = [
  { r: 'Owner, Admin', sees: 'Every report, every team', exp: 'Run, export, schedule' },
  { r: 'Manager', sees: 'Sales, Delivery and Support for their own team · no costs, margins or profit', exp: 'Run, export, schedule' },
  { r: 'Sales', sees: 'Their own pipeline, win rate, reply time and quotes', exp: 'Run and export' },
  { r: 'Member', sees: 'Their own time and tasks', exp: 'Run and export' },
  { r: 'Finance', sees: 'Money reports, including costs and margins', exp: 'Run, export, schedule' },
  { r: 'Support', sees: 'Tickets, SLA and client ratings', exp: 'Run and export' },
  { r: 'Viewer', sees: 'Reports they are given, read only · profit only if granted', exp: 'No export' },
  { r: 'Clients', sees: 'No reports · they see their own statement in the portal', exp: '—' },
];
const SCHEDULES = [
  { name: 'Cash collected', when: 'Mondays 08:00', to: 'Ayesha Khan, Nadia Iqbal', fmt: 'PDF', next: '7 Dec 08:00' },
  { name: 'Revenue by client', when: '1st of the month 09:00', to: 'Ayesha Khan, Nadia Iqbal', fmt: 'PDF', next: '1 Jan 09:00' },
  { name: 'Receivables ageing', when: 'Fridays 17:00', to: 'Nadia Iqbal', fmt: 'PDF', next: '4 Dec 17:00' },
];
const SAVED = [
  { name: 'Gulf clients, revenue in AED', base: 'Revenue by client · filter: UAE', who: 'Yours · edited 28 Nov' },
  { name: 'Overdue more than 14 days', base: 'Receivables ageing · filter: 15+ days', who: 'Shared with Nadia Iqbal' },
  { name: 'Design team hours', base: 'Utilisation · team: Design', who: 'Shared by Sara Javed' },
  { name: 'Bilal’s pipeline', base: 'Pipeline by stage · owner: Bilal Ahmed', who: 'Shared with Bilal Ahmed' },
];

/** Report areas and items a role finds in the library (design: "What each role finds here"). */
function libraryFor(role: Role) {
  const areas: Record<Role, string[]> = {
    owner: ['Sales', 'Money', 'Delivery', 'Support', 'AI'], admin: ['Sales', 'Money', 'Delivery', 'Support', 'AI'],
    manager: ['Sales', 'Delivery', 'Support'], sales: ['Sales'], member: ['Delivery'], finance: ['Money'], support: ['Support'],
    viewer: ['Sales', 'Money', 'Delivery', 'Support'],
  };
  const memberOk = ['Time by person and project', 'Utilisation', 'Milestones due'];
  const salesOk = ['Pipeline by stage', 'Win rate and lost reasons', 'Lead sources and reply time', 'Quotes sent and accepted'];
  const allowed = (restricted?: string) => !restricted || restricted.toLowerCase().split(', ').includes(role);
  return LIB.filter((g) => areas[role].includes(g.label))
    .map((g) => ({ ...g, items: g.items.filter((i) => allowed(i[4]) && (role !== 'member' || memberOk.includes(i[0])) && (role !== 'sales' || salesOk.includes(i[0]))) }))
    .filter((g) => g.items.length);
}

function Reports() {
  const { role } = useTeam();
  const toast = useToast();
  const lib = libraryFor(role);
  const total = lib.reduce((s, g) => s + g.items.length, 0);
  const [area, setArea] = useState('All');
  const [q, setQ] = useState('');
  const [stars, setStars] = useState<Set<string>>(() => new Set(LIB.flatMap((g) => g.items.filter((i) => i[3]).map((i) => i[0]))));
  const ownerish = role === 'owner' || role === 'admin';
  const canSchedule = ownerish || role === 'finance';
  const scope: Partial<Record<Role, string>> = {
    manager: 'Team scope: totals cover your Design team only. No costs, margins or profit.',
    sales: 'Your own scope: totals cover your leads, deals and quotes only.',
    member: 'Your own scope: your time and tasks only.',
    finance: 'Finance scope: money reports, including costs and margins.',
    support: 'Support scope: tickets, SLA and client ratings.',
    viewer: 'Read only: reports shared with you, no export. Profit only if granted.',
  };
  const groups = lib.filter((g) => area === 'All' || g.label === area)
    .map((g) => ({ ...g, items: g.items.filter((i) => !q || `${i[0]} ${i[1]}`.toLowerCase().includes(q.toLowerCase())) }))
    .filter((g) => g.items.length);
  const schedules = SCHEDULES.filter((s) => ownerish || s.to.includes('Nadia Iqbal'));
  return (
    <TeamShell active="reports"><div className="tu-page">
      <PageHeader
        title="Reports"
        description={`${total} reports you can open · numbers follow your role, so two people may see different totals`}
        actions={role !== 'viewer' ? <Button disabled leadingIcon={<Plus />}>New report · coming in v1.5</Button> : undefined}
      />
      {scope[role] && <ReadOnlyNote>{scope[role]}</ReadOnlyNote>}
      <div className="tu-reports">
        <nav className="tu-areas" aria-label="Report areas">
          <SearchInput aria-label="Find a report" placeholder="Find a report" size="sm" value={q} onValueChange={setQ} />
          {['All', ...lib.map((g) => g.label)].map((a) => (
            <button key={a} type="button" aria-pressed={area === a} className="tu-area" onClick={() => setArea(a)}>
              <span>{a}</span><span className="tu-muted">{a === 'All' ? total : lib.find((g) => g.label === a)?.items.length}</span>
            </button>
          ))}
          {ownerish && <><a className="tu-area" href="#" onClick={(e) => { e.preventDefault(); document.getElementById('tu-saved')?.scrollIntoView({ behavior: 'smooth' }); }}>Saved views · 4</a><a className="tu-area" href="#" onClick={(e) => { e.preventDefault(); document.getElementById('tu-sched')?.scrollIntoView({ behavior: 'smooth' }); }}>Scheduled · 3</a></>}
        </nav>
        <div className="tu-stack tu-grow">
          {ownerish && (
            <Card variant="panel" id="tu-saved">
              <CardHeader title="Saved views" />
              <ul className="tu-saved">
                {SAVED.map((s) => (
                  <li key={s.name}><a href="#" onClick={(e) => { e.preventDefault(); toast.success(`Opens ${s.base}`); }}><strong>{s.name}</strong><span className="tu-muted">{s.base}</span><span className="tu-muted">{s.who}</span></a></li>
                ))}
              </ul>
            </Card>
          )}
          {groups.map((g) => (
            <section key={g.label} className="tu-repgroup" aria-label={`${g.label} reports`}>
              <h2 className="tu-h2">{g.label} · {g.items.length}</h2>
              <p className="tu-muted">{g.note}</p>
              <Card variant="flush">
                <ul className="tu-replist">
                  {g.items.map(([name, desc, last, , restricted, scheduled]) => {
                    const on = stars.has(name);
                    return (
                      <li key={name}>
                        <button type="button" className="tu-star" aria-pressed={on} aria-label={on ? `Remove ${name} from saved` : `Save ${name}`}
                          onClick={() => setStars((s) => { const n = new Set(s); if (n.has(name)) n.delete(name); else n.add(name); return n; })}>
                          <Star aria-hidden="true" fill={on ? 'var(--cos-color-text)' : 'none'} color={on ? 'var(--cos-color-text)' : 'var(--cos-color-text-muted)'} />
                        </button>
                        <div className="tu-cell tu-grow">
                          <a href="#" onClick={(e) => { e.preventDefault(); toast.success(`${name} opens with your ${ownerish ? 'whole-business' : role} totals.`); }}>{name}</a>
                          <span className="tu-muted">{desc}</span>
                        </div>
                        <div className="tu-repmeta">
                          {restricted && <Badge size="dense" tone="neutral">{restricted}</Badge>}
                          {scheduled && canSchedule && <Badge size="dense" tone="info">Scheduled</Badge>}
                          <span className="tu-muted">{last}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </section>
          ))}
          {!groups.length && <div className="tu-empty"><strong>No reports match</strong><span>Try another word or area.</span></div>}
          {canSchedule && (
            <section id="tu-sched" className="tu-repgroup">
              <h2 className="tu-h2">Scheduled reports</h2>
              <p className="tu-muted">Emailed as PDF to people in this workspace only · each person gets only what their own role can see · Pakistan time</p>
              <DataTable
                label="Scheduled reports"
                rows={schedules}
                getRowId={(r) => r.name}
                pinFirstColumn
                columns={[
                  { key: 'name', header: 'Report', kind: 'id' },
                  { key: 'when', header: 'When' },
                  { key: 'to', header: 'To' },
                  { key: 'fmt', header: 'Format' },
                  { key: 'next', header: 'Next send', kind: 'date' },
                  { key: 'actions', header: 'Actions', cell: (r) => <span className="tu-actions"><Button size="xs" onClick={() => toast.success(`Edit schedule: ${r.name}`)}>Edit</Button><Button size="xs" variant="quiet" onClick={() => toast.success(`${r.name} paused`)}>Pause</Button></span> },
                ]}
              />
            </section>
          )}
          <section className="tu-repgroup">
            <h2 className="tu-h2">What each role finds here</h2>
            <p className="tu-muted">The library hides reports a role cannot open. Totals are limited to the records that person can see.</p>
            <DataTable
              label="Reports by role"
              rows={REPORT_ROLES}
              getRowId={(x) => x.r}
              columns={[
                { key: 'r', header: 'Role', kind: 'id' },
                { key: 'sees', header: 'Sees' },
                { key: 'exp', header: 'Export', cell: (x) => <span className={x.exp === 'No export' ? 'tu-danger' : undefined}>{x.exp}</span> },
              ]}
            />
          </section>
        </div>
      </div>
    </div></TeamShell>
  );
}

/* ------------------------------------------------------------------ settings */

const SETTINGS_PAGES: Array<{ group: string; items: Array<[string, string]> }> = [
  { group: 'Workspace', items: [['general', 'General'], ['money', 'Money']] },
  { group: 'People', items: [['team', 'Team and invites'], ['roles', 'Roles']] },
];
/** Settings pages each role may open (design: Menus by role › Limited Settings). */
function pagesFor(role: Role): string[] {
  if (role === 'owner' || role === 'admin') return ['general', 'money', 'team', 'roles'];
  if (role === 'manager') return ['team'];
  if (role === 'finance') return ['money'];
  return [];
}

function Settings({ sub }: { sub: string[] }) {
  const { role } = useTeam();
  const allowed = pagesFor(role);
  const page = sub[0] ?? allowed[0];
  if (!page || !allowed.includes(page)) return <NoAccess path={`/settings${sub[0] ? `/${sub[0]}` : ''}`} />;
  return (
    <TeamShell active="settings"><div className="tu-page">
      <div className="tu-settings">
        <nav className="tu-setnav" aria-label="Settings">
          <p className="tu-setnav__title">Settings</p>
          {SETTINGS_PAGES.map((g) => {
            const items = g.items.filter(([k]) => allowed.includes(k));
            if (!items.length) return null;
            return (
              <div key={g.group} className="tu-setnav__group">
                <p className="tu-setnav__label">{g.group}</p>
                {items.map(([k, label]) => <a key={k} href={`#/settings/${k}`} aria-current={k === page ? 'page' : undefined}>{label}</a>)}
              </div>
            );
          })}
          {role === 'manager' && <p className="tu-muted tu-setnav__note">Team scope only. Roles, custom fields, integrations, company details and billing are not in your Settings.</p>}
          {role === 'finance' && <p className="tu-muted tu-setnav__note">Money only. Team, roles, pipelines, automations, WhatsApp and Meta connections and billing are not in your Settings.</p>}
        </nav>
        <div className="tu-setbody">
          {page === 'general' && <SettingsGeneral />}
          {page === 'team' && <SettingsTeam />}
          {page === 'roles' && <SettingsRoles />}
          {page === 'money' && <SettingsMoney />}
        </div>
      </div>
    </div></TeamShell>
  );
}

function SaveBar({ who = 'Omar Farooq' }: { who?: string }) {
  const toast = useToast();
  return (
    <div className="tu-savebar">
      <span className="tu-muted">Last saved 28 Nov by {who}</span>
      <Button variant="danger-ghost" onClick={() => toast.success('Changes discarded')}>Discard</Button>
      <Button variant="primary" onClick={() => toast.success('Saved. New quotes and invoices use these details.')}>Save changes</Button>
    </div>
  );
}

function SettingsGeneral() {
  const { role } = useTeam();
  const toast = useToast();
  const [sub, setSub] = useState('');
  const [color, setColor] = useState('#1E3A5F');
  const tint = agencyColor(color);
  return (
    <>
      <PageHeader eyebrow="Settings / Workspace" title="General" description="Your company details appear on quotes, contracts, invoices and the client portal." actions={<SaveBar />} />
      <ReadOnlyNote>Owner and Admin can change this page. Other roles do not see it.</ReadOnlyNote>
      <Card variant="panel">
        <CardHeader title="Company details" />
        <p className="tu-muted">Legal name, tax numbers and contact details print on every quote and invoice.</p>
        <div className="tu-grid2">
          <Field label="Workspace name"><Input defaultValue="Coconut Studio" /></Field>
          <Field label="Legal name"><Input defaultValue="Coconut Studio (Private) Limited" /></Field>
          <Field label="NTN"><Input defaultValue="1234567-8" /></Field>
          <Field label="Sales tax registration (STRN)"><Input defaultValue="32-77-8761-234-56" /></Field>
          <Field label="Phone"><Input type="tel" defaultValue="+92 51 2345 678" /></Field>
          <Field label="Email for clients"><Input type="email" defaultValue="hello@coconutstudio.pk" /></Field>
          <Field label="Website"><Input type="url" defaultValue="coconutstudio.pk" /></Field>
          <Field label="Business type"><Select defaultValue="agency" options={[{ value: 'agency', label: 'Agency or studio' }, { value: 'consult', label: 'Consultancy' }, { value: 'it', label: 'IT and software services' }]} /></Field>
        </div>
      </Card>
      <Card variant="panel">
        <CardHeader title="Logo and colour" />
        <p className="tu-muted">Your logo leads every client page, PDF and email.</p>
        <div className="tu-logo">
          <span className="tu-logo__mark" role="img" aria-label="Current logo" style={tint ? { background: tint, color: textOnAgencyColor(tint) } : undefined}>C</span>
          <div className="tu-stack">
            <div className="tu-actions"><Button onClick={() => toast.success('Pick a PNG or SVG')}>Upload new logo</Button><Button variant="quiet">Remove</Button></div>
            <span className="tu-muted">PNG or SVG, square, at least 256 px, under 2 MB</span>
          </div>
        </div>
        <div className="tu-grid2">
          <Field
            label="Colour for your documents and initials"
            hint={tint ? undefined : 'Use a hex code like #1E3A5F'}
            success={tint ? `Shows on invoice, quote and contract headers, emails, and your initials tile. Letter in ${textOnAgencyColor(tint) === '#FFFFFF' ? 'white' : 'ink'} (${contrastRatio(tint, textOnAgencyColor(tint)).toFixed(1)}:1).` : undefined}
          >
            <Input value={color} onChange={(e) => setColor(e.target.value)} />
          </Field>
          <div className="tu-preview" aria-label="Preview: invoice header">
            <DocumentHeader brand={{ name: 'Coconut Studio', color: tint }} title="Invoice" number="INV-0142" meta="Issued 1 Dec 2026 · due 15 Dec 2026" />
          </div>
        </div>
        <p className="tu-muted">Buttons, links, statuses and charts stay in Coconut OS colours so every client page reads well. </p>
      </Card>
      <Card variant="panel">
        <CardHeader title="Address" />
        <p className="tu-muted">Printed under your logo on quotes and invoices.</p>
        <div className="tu-grid2">
          <Field label="Street address"><Input defaultValue="Office 4, Blue Area" /></Field>
          <Field label="City"><Input defaultValue="Islamabad" /></Field>
          <Field label="Postcode"><Input defaultValue="44000" /></Field>
          <Field label="Province"><Select defaultValue="ict" options={[{ value: 'ict', label: 'Islamabad Capital Territory' }, { value: 'pb', label: 'Punjab' }, { value: 'sd', label: 'Sindh' }]} /></Field>
          <Field label="Country"><Select defaultValue="pk" options={[{ value: 'pk', label: 'Pakistan' }, { value: 'ae', label: 'United Arab Emirates' }]} /></Field>
        </div>
        <p className="tu-addr">Coconut Studio (Private) Limited · Office 4, Blue Area, Islamabad 44000, Pakistan · NTN 1234567-8</p>
      </Card>
      <Card variant="panel">
        <CardHeader title="Web address" />
        <p className="tu-muted">Your team signs in here and every client link starts with it. Current: <strong>coconutstudio.coconutos.app</strong></p>
        <div className="tu-grid2">
          <Field label="New web address" hint={sub ? `${sub}.coconutos.app is available` : 'Type a new address'}>
            <Input value={sub} onChange={(e) => setSub(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} placeholder="coconutstudio" />
          </Field>
          <div className="tu-endrow"><Button disabled={!sub} onClick={() => toast.success(`Renamed. Old links redirect to ${sub}.coconutos.app until 1 Mar 2027.`)}>Rename web address</Button></div>
        </div>
        <Alert tone="warning" title="Old links keep working for 90 days, until 1 Mar 2027">
          Sent quotes, invoices, portal invites and booking links will redirect from coconutstudio.coconutos.app to {sub || 'the new address'}{sub ? '.coconutos.app' : ''}. After 1 Mar 2027 the old address stops working and someone else can take it. Update these yourself: the lead form embedded on coconutstudio.pk, WhatsApp auto-replies that quote the address, and printed QR codes. You can rename once every 30 days. Last renamed: never.
        </Alert>
      </Card>
      <Card variant="panel">
        <CardHeader title="Language and formats" />
        <p className="tu-muted">Defaults for the whole workspace. Each person can change their own language in their profile.</p>
        <div className="tu-grid2">
          <Field label="Team language"><Select defaultValue="en" options={[{ value: 'en', label: 'English' }, { value: 'ur', label: 'Urdu (coming 2027)', disabled: true }, { value: 'ar', label: 'Arabic (coming 2027)', disabled: true }]} /></Field>
          <Field label="Language for clients"><Select defaultValue="en-ur" options={[{ value: 'en-ur', label: 'English, AI can add an Urdu version' }, { value: 'en', label: 'English only' }]} /></Field>
          <Field label="Date format"><Select defaultValue="a" options={[{ value: 'a', label: '1 Dec 2026' }, { value: 'b', label: '01/12/2026' }, { value: 'c', label: '2026-12-01' }]} /></Field>
          <Field label="Time format"><Select defaultValue="24" options={[{ value: '24', label: '24-hour (15:00)' }, { value: '12', label: '12-hour (3:00 pm)' }]} /></Field>
          <Field label="Number grouping"><Select defaultValue="intl" options={[{ value: 'intl', label: '2,146,000 (international)' }, { value: 'lakh', label: '21,46,000 (lakh)' }]} /></Field>
          <Field label="Week starts on"><Select defaultValue="mon" options={[{ value: 'mon', label: 'Monday' }, { value: 'sun', label: 'Sunday' }, { value: 'sat', label: 'Saturday' }]} /></Field>
        </div>
        <p className="tu-muted">Preview: Tuesday 1 Dec 2026 · 15:00 · PKR 2,146,000 · Time zone is set in Working time</p>
      </Card>
      {role === 'owner' && (
        <Card variant="panel">
          <CardHeader title="Danger zone" />
          <p className="tu-muted">Transfer ownership to another person, or delete the workspace. Only the Owner can do these.</p>
          <div className="tu-actions">
            <Button variant="danger-outline" onClick={() => toast.success('Transfer ownership: pick an Admin, then confirm with a code.')}>Transfer ownership</Button>
            <Button variant="danger-ghost" onClick={() => toast.success('Delete workspace is in Data and trash.')}>Go to Delete workspace</Button>
          </div>
        </Card>
      )}
    </>
  );
}

interface Person { name: string; email: string; role: string; team: string; cap: string; rate: string; fa: string; last: string; status: 'Active' | 'Suspended' }
const PEOPLE_ROWS: Person[] = [
  { name: 'Ayesha Khan', email: 'ayesha@coconutstudio.pk', role: 'Owner', team: 'All teams', cap: '30 h', rate: 'PKR 4,500', fa: 'On', last: 'Now', status: 'Active' },
  { name: 'Omar Farooq', email: 'omar@coconutstudio.pk', role: 'Admin', team: 'All teams', cap: '40 h', rate: 'PKR 3,200', fa: 'On', last: '2 h ago', status: 'Active' },
  { name: 'Sara Javed', email: 'sara@coconutstudio.pk', role: 'Manager', team: 'Design (lead)', cap: '40 h', rate: 'PKR 2,800', fa: 'On', last: '12 min ago', status: 'Active' },
  { name: 'Hamza Ali', email: 'hamza@coconutstudio.pk', role: 'Member', team: 'Design', cap: '40 h', rate: 'PKR 1,600', fa: 'On', last: '5 min ago', status: 'Active' },
  { name: 'Fahad Siddiqui', email: 'fahad@coconutstudio.pk', role: 'Member', team: 'Development', cap: '40 h', rate: 'PKR 1,900', fa: 'On', last: '19 Nov', status: 'Suspended' },
  { name: 'Usman Tariq', email: 'usman@coconutstudio.pk', role: 'Member', team: 'Development', cap: '40 h', rate: 'PKR 2,100', fa: 'Off, 1 sign-in left', last: '1 h ago', status: 'Active' },
  { name: 'Bilal Ahmed', email: 'bilal@coconutstudio.pk', role: 'Sales', team: 'Sales', cap: '40 h', rate: 'PKR 1,800', fa: 'On', last: '1 h ago', status: 'Active' },
  { name: 'Nadia Iqbal', email: 'nadia@coconutstudio.pk', role: 'Finance', team: 'No team', cap: '32 h', rate: 'PKR 2,000', fa: 'On', last: 'Yesterday 17:40', status: 'Active' },
  { name: 'Hina Raza', email: 'hina@coconutstudio.pk', role: 'Support', team: 'No team', cap: '40 h', rate: 'PKR 1,400', fa: 'On', last: '20 min ago', status: 'Active' },
  { name: 'Zain Malik', email: 'zain.malik@gmail.com', role: 'Viewer', team: 'No team', cap: 'Not booked', rate: 'Not set', fa: 'On', last: '24 Nov', status: 'Active' },
];
type Invite = { email: string; role: string; team?: string };

function SettingsTeam() {
  const { role, person, get, put } = useTeam();
  const toast = useToast();
  const manager = role === 'manager';
  const ownerish = role === 'owner' || role === 'admin';
  const invites = get<Invite[]>('invites', []);
  const cancelled = get<string[]>('invites.cancelled', []);
  const [q, setQ] = useState('');
  const [fRole, setFRole] = useState('all');
  const [fTeam, setFTeam] = useState('all');
  const [fStatus, setFStatus] = useState('any');
  const [open, setOpen] = useState(false);
  const [linkOn, setLinkOn] = useState(true);

  const base = manager ? PEOPLE_ROWS.filter((p) => p.team.startsWith('Design')) : PEOPLE_ROWS;
  const rows = base
    .filter((p) => !q || `${p.name} ${p.email}`.toLowerCase().includes(q.toLowerCase()))
    .filter((p) => fRole === 'all' || p.role === fRole)
    .filter((p) => fTeam === 'all' || p.team.startsWith(fTeam))
    .filter((p) => fStatus === 'any' || p.status === fStatus);
  const fixed = [
    { email: 'rabia.anwar@gmail.com', detail: 'Member · Design · invited by Sara Javed on 28 Nov · expires 5 Dec', status: 'Pending, holds a seat', tone: 'info' as Tone, mine: false },
    ...(manager ? [] : [{ email: 'kashif@coconutstudio.pk', detail: 'Sales · Sales · invited by Ayesha Khan on 13 Nov', status: 'Expired 20 Nov', tone: 'neutral' as Tone, mine: false }]),
  ];
  const allInvites = [
    ...invites.map((i) => ({ email: i.email, detail: `${i.role} · ${i.team ?? 'No team'} · invited by ${person.name} today · expires 8 Dec`, status: 'Pending, holds a seat', tone: 'info' as Tone, mine: true })),
    ...fixed,
  ].filter((i) => !cancelled.includes(i.email));
  const pending = allInvites.filter((i) => i.status.startsWith('Pending')).length;
  const used = 9 + pending;
  const seats = Math.max(10, used);

  return (
    <>
      <PageHeader
        eyebrow="Settings / People"
        title="Team and invites"
        description="Everyone who works in Coconut Studio. Client portal users are free and managed on each client."
        actions={<>{ownerish && <Button onClick={() => toast.success('Teams: Design, Development, Sales')}>Manage teams</Button>}<Button variant="primary" leadingIcon={<Plus />} onClick={() => setOpen(true)}>Invite people</Button></>}
      />
      <ReadOnlyNote>{manager ? 'You see only your own team (Design) and can invite Members and Sales.' : 'Owner and Admin manage everyone (Admins cannot change the Owner). Managers see only their own team and can invite Members and Sales.'}</ReadOnlyNote>
      {!manager && (
        <Alert tone="warning" title={`Seat limit reached: ${used} of ${seats} seats used`} action={role === 'owner' ? <a href="#" onClick={(e) => { e.preventDefault(); toast.success('Seats cost PKR 3,500 each a month.'); }}>Add seats</a> : undefined}>
          9 active people and {pending} pending {pending === 1 ? 'invite' : 'invites'}. Add a seat to invite someone new or to reactivate Fahad. Suspended people and client portal users do not use seats.
        </Alert>
      )}

      <section className="tu-stack">
        <h2 className="tu-h2">People · {base.length}</h2>
        <DataTable<Person>
          label="Team"
          rows={rows}
          getRowId={(r) => r.email}
          pinFirstColumn
          toolbar={
            <TableToolbar>
              <SearchInput aria-label="Search name or email" placeholder="Search name or email" size="sm" value={q} onValueChange={setQ} />
              <div className="tu-filter"><Select aria-label="Role" value={fRole} onValueChange={setFRole} options={[{ value: 'all', label: 'All roles' }, ...['Owner', 'Admin', 'Manager', 'Sales', 'Member', 'Finance', 'Support', 'Viewer'].map((r) => ({ value: r, label: r }))]} /></div>
              {!manager && <div className="tu-filter"><Select aria-label="Team" value={fTeam} onValueChange={setFTeam} options={[{ value: 'all', label: 'All teams' }, ...['Design', 'Development', 'Sales'].map((r) => ({ value: r, label: r }))]} /></div>}
              <div className="tu-filter"><Select aria-label="Status" value={fStatus} onValueChange={setFStatus} options={[{ value: 'any', label: 'Any status' }, { value: 'Active', label: 'Active' }, { value: 'Suspended', label: 'Suspended' }]} /></div>
            </TableToolbar>
          }
          rowActions={(p) => (p.role === 'Owner' && role !== 'owner') || (manager && p.role === 'Manager') ? null : (
            <Menu label={`Actions for ${p.name}`} align="end" trigger={<button type="button" className="tu-more" aria-label={`Actions for ${p.name}`}>⋯</button>}>
              {p.status === 'Suspended'
                ? <MenuItem disabled description="Needs a free seat. Add a seat first.">Reactivate</MenuItem>
                : <MenuItem onSelect={() => toast.success(`${p.name}'s 2FA reset. They set it up again at next sign-in.`)}>Reset their 2FA</MenuItem>}
              <MenuItem onSelect={() => toast.success(`Change role or team for ${p.name}`)}>Change role or team</MenuItem>
              <MenuItem onSelect={() => toast.success(`${p.name}'s open work`)}>See open work</MenuItem>
              {p.status === 'Active' && p.role !== 'Owner' && <MenuItem onSelect={() => toast.success(`${p.name} suspended. Their work stays, the seat is freed.`)}>Suspend</MenuItem>}
              {p.role !== 'Owner' && <MenuItem tone="danger" description="Open tasks and tickets move to someone you choose. Time logs and comments stay." onSelect={() => toast.success('Choose who takes over the work')}>Remove and reassign work…</MenuItem>}
            </Menu>
          )}
          columns={[
            { key: 'name', header: 'Person', cell: (p) => <span className="tu-person"><Avatar name={p.name} size={32} tone={p.status === 'Suspended' ? 'neutral' : 'ink'} /><span className="tu-cell"><strong>{p.name}</strong><span className="tu-muted">{p.email}</span></span></span> },
            { key: 'role', header: 'Role' },
            { key: 'team', header: 'Team' },
            { key: 'cap', header: 'Capacity', kind: 'number' },
            ...(manager ? [] : [{ key: 'rate', header: 'Cost / hour', kind: 'number' as const }]),
            { key: 'fa', header: '2FA', cell: (p) => <Badge size="dense" tone={p.fa === 'On' ? 'success' : 'warning'}>{p.fa}</Badge> },
            { key: 'last', header: 'Last active', kind: 'muted' },
            { key: 'status', header: 'Status', cell: (p) => <Badge size="dense" tone={p.status === 'Active' ? 'success' : 'neutral'}>{p.status}</Badge> },
          ]}
        />
        {!manager && <ReadOnlyNote>Private cost rate: Cost / hour is the internal cost of one hour of each person&apos;s time, used for project profit and margin. Only Owner, Admin and Finance see or edit it. Manager view: the column is hidden and Managers see only their own team. People never see their own rate.</ReadOnlyNote>}
      </section>

      <Card variant="panel">
        <CardHeader title={`Pending invites · ${allInvites.length}`} />
        <p className="tu-muted">Invites expire after 7 days. A pending invite holds a seat; an expired one does not.</p>
        <ul className="tu-invites">
          {allInvites.map((i) => (
            <li key={i.email}>
              <div className="tu-cell tu-grow"><strong>{i.email}</strong><span className="tu-muted">{i.detail}</span></div>
              <Badge size="dense" tone={i.tone}>{i.status}</Badge>
              <span className="tu-actions">
                <Button size="sm" onClick={() => toast.success(`Invite sent again to ${i.email}`)}>Resend</Button>
                <Button size="sm" variant="quiet" onClick={() => {
                  if (i.mine) put('invites', invites.filter((x) => x.email !== i.email));
                  else put('invites.cancelled', [...cancelled, i.email]);
                  toast.success(`Invite to ${i.email} cancelled`);
                }}>Cancel invite</Button>
              </span>
            </li>
          ))}
          {!allInvites.length && <li className="tu-muted">No pending invites.</li>}
        </ul>
      </Card>

      {ownerish && (
        <Card variant="panel">
          <CardHeader title="Invite link" action={<Switch checked={linkOn} onCheckedChange={setLinkOn} label={linkOn ? 'On' : 'Off'} />} />
          <p className="tu-muted">Anyone with this link joins with the role you pick. Share it in your team&apos;s WhatsApp group or print the QR code.</p>
          {linkOn && <InviteLinkForm used={'Used 3 of 10 times · expires 9 Dec · each join uses a seat; when seats run out, the link shows "Ask the Owner to add a seat".'} />}
        </Card>
      )}
      <InviteDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

function InviteLinkForm({ used }: { used: string }) {
  const toast = useToast();
  const link = 'coconutstudio.coconutos.app/join/7Hk2-pQ9x';
  return (
    <div className="tu-stack">
      <div className="tu-grid2">
        <Field label="Joins as"><Select defaultValue="Member" options={['Member', 'Sales', 'Support', 'Viewer'].map((r) => ({ value: r, label: r }))} /></Field>
        <Field label="Valid for"><Select defaultValue="7" options={[{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }]} /></Field>
        <Field label="Max uses"><Input defaultValue="10" inputMode="numeric" /></Field>
        <Field label="Only these email domains" optional hint="Admin, Manager and Finance cannot be given by link."><Input defaultValue="coconutstudio.pk" /></Field>
      </div>
      <p className="tu-muted">{used}</p>
      <div className="tu-copy">
        <Input readOnly value={link} aria-label="Invite link" />
        <Button leadingIcon={<Copy />} onClick={() => { navigator.clipboard?.writeText(`https://${link}`).catch(() => {}); toast.success('Link copied'); }}>Copy</Button>
      </div>
      <div className="tu-actions">
        <Button onClick={() => toast.success('QR code downloaded')}>Download QR</Button>
        <Button variant="danger-ghost" onClick={() => toast.success('New link made. The old one stops working.')}>Reset link (the old one stops working)</Button>
      </div>
    </div>
  );
}

function InviteDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { role, get, put } = useTeam();
  const toast = useToast();
  const manager = role === 'manager';
  const [tab, setTab] = useState<'email' | 'link'>('email');
  const roleOpts = manager ? ['Member', 'Sales'] : ['Member', 'Admin', 'Manager', 'Sales', 'Finance', 'Support', 'Viewer'];
  const teamOpts = manager ? ['Design'] : ['Development', 'Design', 'Sales', 'No team'];
  const blank = (): Invite => ({ email: '', role: 'Member', team: manager ? 'Design' : 'Development' });
  const [rows, setRows] = useState<Invite[]>(() => [blank(), blank()]);
  const [note, setNote] = useState('Welcome to Coconut Studio. Usman and Bilal will walk you through your first week on Monday.');
  const [addSeats, setAddSeats] = useState(false);
  const valid = rows.filter((r) => /.+@.+\..+/.test(r.email.trim()));
  const n = valid.length;
  const ready = n > 0 && (role !== 'owner' || addSeats);
  const set = (i: number, patch: Partial<Invite>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const send = () => {
    put('invites', [...get<Invite[]>('invites', []), ...valid.map((r) => ({ ...r, email: r.email.trim() }))]);
    toast.success(role === 'owner' ? `${n} ${n === 1 ? 'invite' : 'invites'} sent. Seats: 10 → ${10 + n}.`
      : role === 'admin' ? `${n} ${n === 1 ? 'invite' : 'invites'} waiting: Ayesha gets a request to add seats.`
        : `${n} ${n === 1 ? 'invite' : 'invites'} sent.`);
    setRows([blank(), blank()]); setAddSeats(false); onOpenChange(false);
  };
  const primary = tab === 'link'
    ? <Button variant="primary" onClick={() => { onOpenChange(false); toast.success('Invite link created'); }}>Create link</Button>
    : <Button variant="primary" disabled={!ready} onClick={send}>{role === 'owner' && n ? `Add ${n} ${n === 1 ? 'seat' : 'seats'} and send invites` : 'Send invites'}</Button>;
  return (
    <Dialog open={open} onOpenChange={onOpenChange} size="lg" title="Invite people" description="They get an email with a link to join Coconut Studio. The link works for 7 days."
      footer={<><Button variant="quiet" onClick={() => onOpenChange(false)}>Cancel</Button>{primary}</>}>
      <div className="tu-stack">
        {!manager && <SegmentedControl aria-label="How to invite" value={tab} onValueChange={(v) => setTab(v as 'email' | 'link')} options={[{ value: 'email', label: 'By email' }, { value: 'link', label: 'Invite link' }]} />}
        {tab === 'email' ? (
          <>
            <div className="tu-invrows">
              <div className="tu-invrow tu-invrow--head" aria-hidden="true"><span>Email</span><span>Role</span><span>Team</span><span /></div>
              {rows.map((r, i) => (
                <div className="tu-invrow" key={i}>
                  <Input type="email" placeholder="name@company.com" aria-label={`Email ${i + 1}`} value={r.email} onChange={(e) => set(i, { email: e.target.value })} />
                  <Select aria-label={`Role ${i + 1}`} value={r.role} onValueChange={(v) => set(i, { role: v })} options={roleOpts.map((o) => ({ value: o, label: o }))} />
                  <Select aria-label={`Team ${i + 1}`} value={r.team} onValueChange={(v) => set(i, { team: v })} options={teamOpts.map((o) => ({ value: o, label: o }))} />
                  <button type="button" className="tu-more" aria-label="Remove this row" onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((_, j) => j !== i) : [blank()]))}><X aria-hidden="true" /></button>
                </div>
              ))}
            </div>
            <div className="tu-actions">
              <Button variant="ghost" size="sm" leadingIcon={<Plus />} onClick={() => setRows((rs) => [...rs, blank()])}>Add another</Button>
              <Button variant="quiet" size="sm" onClick={() => toast.info('Paste emails separated by commas or new lines; each becomes a row. Max 20 at a time.')}>Paste a list</Button>
            </div>
            <p className="tu-muted">Member can see the projects and tasks they are on, log time, and submit expenses. Sales can work their own leads, deals and quotes. Neither sees costs or reports. <a href="#/settings/roles" onClick={() => onOpenChange(false)}>Compare roles</a></p>
            <Field label="Personal note" optional><Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
            {n > 0 && !manager && (
              <Alert tone="warning" title={`No free seats. Inviting ${n} ${n === 1 ? 'person needs 1 more seat' : `people needs ${n} more seats`}.`}>
                Your Pro trial is free until 10 Dec. After that, {10 + n} seats cost PKR {((10 + n) * 3500).toLocaleString('en-US')} a month (PKR 3,500 each) instead of PKR 35,000.
                {role === 'owner'
                  ? <span className="tu-seatcheck"><Checkbox checked={addSeats} onCheckedChange={(v) => setAddSeats(v === true)} label={`Add ${n} ${n === 1 ? 'seat' : 'seats'} (10 → ${10 + n})`} /></span>
                  : <span className="tu-seatcheck tu-muted">Only the Owner can add seats. If Omar (Admin) invites, Ayesha gets a request to approve.</span>}
              </Alert>
            )}
          </>
        ) : (
          <>
            <p className="tu-muted">One link for one role. Anyone who opens it can join until it expires or runs out of uses.</p>
            <InviteLinkForm used={'Valid 7 days, until 13 Dec · 0 of 10 uses. Each person who joins uses a seat. You have 0 free seats, so people who open the link see "Ask Ayesha Khan to add a seat" until one is free.'} />
          </>
        )}
      </div>
    </Dialog>
  );
}

type Scope = 'All' | 'Team' | 'Mine' | 'Read' | 'Approve' | 'Request' | 'If granted' | '—';
const SCOPE_CLASS: Record<Scope, string> = { All: 'all', Team: 'team', Mine: 'mine', Read: 'read', Approve: 'approve', Request: 'request', 'If granted': 'granted', '—': 'none' };
const ROLE_CARDS = [
  { name: 'Owner', count: '1 person', desc: 'Everything, including billing, deleting the workspace and transferring ownership.' },
  { name: 'Admin', count: '1 person', desc: 'Everything except billing changes, deleting the workspace and changing the Owner.' },
  { name: 'Manager', count: '1 person', desc: 'Runs a team: their leads, deals, projects and approvals up to the limits.' },
  { name: 'Sales', count: '1 person', desc: 'Own leads, deals and quotes. Asks for discounts above 15%.' },
  { name: 'Member', count: '3 people', desc: 'Projects and tasks they are on. No deals, invoices or costs.' },
  { name: 'Finance', count: '1 person', desc: 'Invoices, payments, expenses and costs. No leads, no project plans.' },
  { name: 'Support', count: '1 person', desc: 'All tickets and client conversations. No deals, quotes or costs.' },
  { name: 'Viewer', count: '1 person', desc: 'Reads dashboards and reports. Cannot create, send or export. Profit and costs only if granted.' },
  { name: 'Client Admin', count: 'Portal · free', desc: 'Client role. Their own company in the portal: projects, approvals, invoices, tickets; invites colleagues.', client: true },
  { name: 'Client', count: 'Portal · free', desc: 'Client role. Sees what they are invited to: shared projects, reviews and their own requests.', client: true },
];
const LEGEND: Array<[Scope, string]> = [['All', 'every record'], ['Team', 'their team'], ['Mine', 'own records'], ['Read', 'see only'], ['Approve', 'decides requests'], ['Request', 'asks, someone approves'], ['If granted', 'read only if the Owner turns it on'], ['—', 'hidden']];
const GRID: Array<string | [string, Scope[]]> = [
  'Sales',
  ['See leads', ['All', 'All', 'Team', 'Mine', '—', '—', '—', 'Read']],
  ['See deals and pipeline', ['All', 'All', 'Team', 'Mine', '—', 'Read', '—', 'Read']],
  ['Send a quote', ['All', 'All', 'Team', 'Mine', '—', '—', '—', '—']],
  ['Discount above 15%', ['Approve', 'Approve', 'Approve', 'Request', '—', '—', '—', '—']],
  'Delivery',
  ['See projects', ['All', 'All', 'Team', 'Read', 'Mine', '—', 'Read', 'Read']],
  ['Create tasks', ['All', 'All', 'Team', '—', 'Mine', '—', '—', '—']],
  'Money',
  ['See invoices', ['All', 'All', 'Read', 'Read', '—', 'All', '—', 'Read']],
  ['Send an invoice', ['All', 'All', '—', '—', '—', 'All', '—', '—']],
  ['Approve an expense', ['Approve', 'Approve', '—', '—', '—', 'Approve', '—', '—']],
  ['See costs, margins and profit', ['All', 'All', '—', '—', '—', 'All', '—', 'If granted']],
  'Support and workspace',
  ['See tickets', ['All', 'All', 'Team', 'Read', 'Mine', 'Read', 'All', 'Read']],
  ['Invite people', ['All', 'All', 'Team', '—', '—', '—', '—', '—']],
  ['Plan, seats and AI usage', ['All', 'Read', '—', '—', '—', '—', '—', '—']],
  ['Export all workspace data', ['All', 'All', '—', '—', '—', '—', '—', '—']],
];
const COLS = ['Owner', 'Admin', 'Manager', 'Sales', 'Member', 'Finance', 'Support', 'Viewer'];

function ScopeChip({ v }: { v: Scope }) {
  return <span className={`tu-scope tu-scope--${SCOPE_CLASS[v]}`}>{v}</span>;
}

function SettingsRoles() {
  const toast = useToast();
  const [preview, setPreview] = useState('manager');
  const previewOpts = useMemo(() => [['manager', 'Manager (Sara Javed)'], ['sales', 'Sales (Bilal Ahmed)'], ['member', 'Member (Hamza Ali)'], ['finance', 'Finance (Nadia Iqbal)'], ['support', 'Support (Hina Raza)'], ['viewer', 'Viewer (Zain Malik)']].map(([value, label]) => ({ value, label })), []);
  return (
    <>
      <PageHeader eyebrow="Settings / People" title="Roles" description="What each role can see and do. The server checks these on every action, including AI." actions={<Button disabled>Duplicate role · Business</Button>} />
      <div className="tu-previewas">
        <Field label="Preview as"><Select value={preview} onValueChange={setPreview} options={previewOpts} /></Field>
        <Button onClick={() => { window.location.href = `${window.location.pathname}?role=${preview}#${preview === 'viewer' ? '/dashboard' : '/today'}`; }}>Open preview</Button>
      </div>
      <ReadOnlyNote>Owner and Admin can open this page. Preview shows the app exactly as that role sees it.</ReadOnlyNote>
      <Alert tone="info" title="Custom roles need the Business plan" action={<a href="#" onClick={(e) => { e.preventDefault(); toast.success('Business plan: custom roles and more.'); }}>See Business plan</a>}>
        On Business you can duplicate any default role and narrow it, for example a &quot;Project lead&quot; who manages projects but never sees deals. Default roles below work on every plan.
      </Alert>
      <section className="tu-stack">
        <h2 className="tu-h2">Default roles · 8 internal and 2 client roles</h2>
        <div className="tu-rolecards">
          {ROLE_CARDS.map((r) => (
            <div key={r.name} className={r.client ? 'tu-rolecard tu-rolecard--client' : 'tu-rolecard'}>
              <div className="tu-rolecard__head"><strong>{r.name}</strong><span className="tu-muted">{r.count}</span></div>
              <p>{r.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="tu-stack">
        <h2 className="tu-h2">Permissions</h2>
        <ul className="tu-legendlist">{LEGEND.map(([c, m]) => <li key={c}><ScopeChip v={c} /> {m}</li>)}</ul>
        <div className="tu-permwrap" tabIndex={0} role="region" aria-label="Permissions table, scrolls sideways">
          <table className="tu-perm">
            <thead><tr><th scope="col">Action</th>{COLS.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>
              {GRID.map((row) => typeof row === 'string'
                ? <tr key={row} className="tu-perm__group"><th colSpan={9} scope="colgroup">{row}</th></tr>
                : <tr key={row[0]}><th scope="row">{row[0]}</th>{row[1].map((v, i) => <td key={i}><ScopeChip v={v} /></td>)}</tr>)}
            </tbody>
          </table>
        </div>
        <ReadOnlyNote>Default roles cannot be edited. Hard limits apply to every role: nobody skips 2FA, deletes a signed contract, sent invoice or payment, and AI never does more than the person using it.</ReadOnlyNote>
      </section>
      <Card variant="panel">
        <CardHeader title="Custom roles" action={<Badge tone="info">Business</Badge>} />
        <p className="tu-muted">0 custom roles · how it works on Business:</p>
        <ol className="tu-steps">
          <li>Duplicate a default role, for example Manager.</li>
          <li>Turn each scope down: All → Team → Mine → Read → none.</li>
          <li>Preview as the new role, then assign it to people.</li>
        </ol>
        <p className="tu-muted">A role can never exceed your own access. Scopes you do not have yourself are greyed out. An Admin cannot create a role that changes billing, deletes the workspace or transfers ownership.</p>
      </Card>
    </>
  );
}

/** Not in the design files yet: built from "Money: tax, numbering, payment terms, reminders" (Menus by role) and figures used elsewhere. */
function SettingsMoney() {
  const { role } = useTeam();
  const [rem, setRem] = useState<Record<string, boolean>>({ '−3': true, '0': true, '+3': true, '+7': true, '+14': true, '+30': true });
  return (
    <>
      <PageHeader eyebrow="Settings / Workspace" title="Money" description="Tax, invoice numbering, payment terms and reminders for every quote and invoice." actions={<SaveBar who={role === 'finance' ? 'Nadia Iqbal' : 'Omar Farooq'} />} />
      <ReadOnlyNote>Owner, Admin and Finance can change this page.</ReadOnlyNote>
      <Card variant="panel">
        <CardHeader title="Tax" />
        <div className="tu-grid2">
          <Field label="Sales tax" hint="Charged on services, shown on every invoice"><Select defaultValue="16" options={[{ value: '16', label: '16% sales tax' }, { value: '0', label: 'No tax' }]} /></Field>
          <Field label="UAE clients"><Select defaultValue="vat" options={[{ value: 'vat', label: '5% VAT when the client has a TRN' }, { value: '0', label: 'No tax' }]} /></Field>
        </div>
      </Card>
      <Card variant="panel">
        <CardHeader title="Numbering" />
        <div className="tu-grid2">
          <Field label="Next invoice number" hint="Numbers never repeat or skip"><Input defaultValue="INV-0153" /></Field>
          <Field label="Next quote number"><Input defaultValue="Q-0092" /></Field>
        </div>
      </Card>
      <Card variant="panel">
        <CardHeader title="Payment terms" />
        <div className="tu-grid2">
          <Field label="Default terms"><Select defaultValue="14" options={[{ value: '0', label: 'Due on receipt' }, { value: '7', label: '7 days' }, { value: '14', label: '14 days' }, { value: '30', label: '30 days' }]} /></Field>
          <Field label="Currencies"><Select defaultValue="pkr" options={[{ value: 'pkr', label: 'PKR, with AED for Gulf clients' }, { value: 'pkr-only', label: 'PKR only' }]} /></Field>
        </div>
      </Card>
      <Card variant="panel">
        <CardHeader title="Reminders" />
        <p className="tu-muted">Sent on WhatsApp and email, in days from the due date. They pause while a payment is being checked.</p>
        <div className="tu-reminders">
          {Object.keys(rem).map((k) => (
            <Switch key={k} checked={rem[k]} onCheckedChange={(v) => setRem((r) => ({ ...r, [k]: v }))} label={`${k} days`} description={k === '+14' ? 'Also tells Ayesha' : undefined} />
          ))}
        </div>
      </Card>
    </>
  );
}

/* ------------------------------------------------------------------ routes */

function TicketsRoute({ sub }: { sub: string[] }) {
  return sub[0] ? <TicketPage id={sub[0]} /> : <Tickets />;
}

export const SUPPORT_ROUTES: TeamRoutes = {
  tickets: TicketsRoute,
  reports: () => <Reports />,
  settings: Settings,
};
