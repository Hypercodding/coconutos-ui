'use client';
import { useMemo, useState } from 'react';
import { Copy, Download, FileText, MoreHorizontal, Plus, Send } from 'lucide-react';
import {
  AISuggestion, Alert, Badge, BulkBar, Button, Card, CardHeader, Checkbox, DataTable, Dialog, Field, Input, KpiTile, Menu, MenuItem,
  MoneyInput, PageHeader, Progress, SearchInput, Select, Sheet, TableToolbar, Tabs, TabsList, TabsTrigger, Textarea, useToast,
  type Column, type Tone,
} from '@coconutos/ui';
import type { TeamRoutes } from '../App';
import { ReadOnlyNote, TeamShell } from '../Shell';
import { useTeam } from '../store';

/* ------------------------------------------------------------------ data (design: InvoicesList, Invoice, Receivables, Expenses) */

type Group = 'Drafts' | 'Sent' | 'Overdue' | 'Paid';
interface Inv {
  g: Group; num: string; issued: string; client: string; what: string; amount: string; value: number; cur: 'PKR' | 'AED';
  due: string; dueNote: string; dueTone?: 'danger' | 'warning' | 'success'; status: string; tone: Tone; flag?: string; flagTone?: Tone; rem: string; remInfo?: boolean;
}

const INVOICES: Inv[] = [
  { g: 'Drafts', num: 'Draft', issued: 'Number on send', client: 'Al Noor Dental', what: 'Patient app: milestone 3, time and expenses', amount: 'PKR 283,080', value: 283080, cur: 'PKR', due: '16 Dec 2026', dueNote: '15 days after sending', status: 'Draft to review', tone: 'neutral', flag: 'Tax rate missing', flagTone: 'danger', rem: 'Default schedule' },
  { g: 'Drafts', num: 'Draft', issued: 'Number on send', client: 'Jinnah Academy', what: 'Admissions portal: milestone 3, approved 30 Nov', amount: 'PKR 184,904', value: 184904, cur: 'PKR', due: '16 Dec 2026', dueNote: '15 days after sending', status: 'Draft to review', tone: 'neutral', flag: 'From milestone', flagTone: 'info', rem: 'Default schedule' },
  { g: 'Drafts', num: 'Draft', issued: 'Number on send', client: 'Zaitoon Foods', what: 'Change request: loyalty points, approved by Kamran', amount: 'PKR 139,200', value: 139200, cur: 'PKR', due: '16 Dec 2026', dueNote: '15 days after sending', status: 'Draft to review', tone: 'neutral', flag: 'From change request', flagTone: 'info', rem: 'Default schedule' },
  { g: 'Overdue', num: 'INV-0128', issued: 'Issued 26 Oct', client: 'Zaitoon Foods', what: 'Packaging design, final 50%', amount: 'PKR 313,200', value: 313200, cur: 'PKR', due: '10 Nov 2026', dueNote: '21 days overdue', dueTone: 'danger', status: 'Overdue', tone: 'danger', flag: 'Escalated to owner', flagTone: 'warning', rem: '5 sent · Ayesha told 24 Nov · next 10 Dec' },
  { g: 'Overdue', num: 'INV-0139', issued: 'Issued 7 Nov', client: 'Zaitoon Foods', what: 'Hosting and support, Oct and Nov', amount: 'PKR 56,800', value: 56800, cur: 'PKR', due: '22 Nov 2026', dueNote: '9 days overdue', dueTone: 'danger', status: 'Overdue', tone: 'danger', flag: 'Proof uploaded', flagTone: 'info', rem: 'Paused · transfer claimed 30 Nov', remInfo: true },
  { g: 'Overdue', num: 'INV-0142', issued: 'Issued 9 Nov', client: 'Al Noor Dental', what: 'Patient app, milestone 2', amount: 'PKR 240,000', value: 240000, cur: 'PKR', due: '24 Nov 2026', dueNote: '7 days overdue', dueTone: 'danger', status: 'Overdue', tone: 'danger', rem: '3 sent · opened today · next 8 Dec' },
  { g: 'Sent', num: 'INV-0145', issued: 'Issued 18 Nov', client: 'Zaitoon Foods', what: 'Ordering app, milestone 1', amount: 'PKR 290,000', value: 290000, cur: 'PKR', due: '3 Dec 2026', dueNote: 'Due in 2 days', dueTone: 'warning', status: 'Viewed', tone: 'info', rem: '1 sent · next 3 Dec' },
  { g: 'Sent', num: 'INV-0146', issued: 'Issued 20 Nov', client: 'Kohsar Realty', what: 'Website care plan, December', amount: 'PKR 58,000', value: 58000, cur: 'PKR', due: '5 Dec 2026', dueNote: 'Due in 4 days', dueTone: 'warning', status: 'Sent', tone: 'neutral', flag: 'Proof: amount differs', flagTone: 'warning', rem: 'Paused · transfer claimed 1 Dec', remInfo: true },
  { g: 'Sent', num: 'INV-0147', issued: 'Issued 21 Nov', client: 'Desert Rose Interiors', what: 'Social media retainer, Oct to Dec', amount: 'AED 12,600', value: 12600, cur: 'AED', due: '6 Dec 2026', dueNote: 'Due in 5 days', dueTone: 'warning', status: 'Viewed 2 times', tone: 'info', rem: 'First reminder 3 Dec' },
  { g: 'Sent', num: 'INV-0148', issued: 'Issued 23 Nov', client: 'Saffron Bistro', what: 'Menu and brand kit', amount: 'PKR 174,000', value: 174000, cur: 'PKR', due: '8 Dec 2026', dueNote: 'In 7 days', status: 'Sent', tone: 'neutral', rem: 'First reminder 5 Dec' },
  { g: 'Sent', num: 'INV-0149', issued: 'Issued 24 Nov', client: 'Habib Pharma', what: 'Product catalogue site, deposit', amount: 'PKR 348,000', value: 348000, cur: 'PKR', due: '9 Dec 2026', dueNote: 'In 8 days', status: 'Viewed', tone: 'info', rem: 'First reminder 6 Dec' },
  { g: 'Sent', num: 'INV-0150', issued: 'Issued 25 Nov', client: 'Jinnah Academy', what: 'Admissions portal, milestone 2', amount: 'PKR 232,000', value: 232000, cur: 'PKR', due: '10 Dec 2026', dueNote: 'In 9 days', status: 'Sent', tone: 'neutral', rem: 'First reminder 7 Dec' },
  { g: 'Sent', num: 'INV-0151', issued: 'Issued 27 Nov', client: 'Rawal Builders', what: 'SEO retainer, December', amount: 'PKR 92,800', value: 92800, cur: 'PKR', due: '12 Dec 2026', dueNote: 'In 11 days', status: 'Sent', tone: 'neutral', rem: 'First reminder 9 Dec' },
  { g: 'Sent', num: 'INV-0152', issued: 'Issued 28 Nov', client: 'Pindi Motors', what: 'Social media, December', amount: 'PKR 116,000', value: 116000, cur: 'PKR', due: '13 Dec 2026', dueNote: 'In 12 days', status: 'Viewed', tone: 'info', rem: 'First reminder 10 Dec' },
  { g: 'Sent', num: 'INV-0153', issued: 'Issued 30 Nov', client: 'Kohsar Realty', what: 'Listing photography, 24 units', amount: 'PKR 69,600', value: 69600, cur: 'PKR', due: '15 Dec 2026', dueNote: 'In 14 days', status: 'Sent', tone: 'neutral', rem: 'First reminder 12 Dec' },
  { g: 'Sent', num: 'INV-0154', issued: 'Issued 30 Nov', client: 'Habib Pharma', what: 'Hosting, 12 months', amount: 'PKR 81,200', value: 81200, cur: 'PKR', due: '15 Dec 2026', dueNote: 'In 14 days', status: 'Sent', tone: 'neutral', rem: 'First reminder 12 Dec' },
  { g: 'Sent', num: 'INV-0155', issued: 'Issued 1 Dec', client: 'Saffron Bistro', what: 'Social media, December', amount: 'PKR 238,400', value: 238400, cur: 'PKR', due: '16 Dec 2026', dueNote: 'In 15 days', status: 'Sent', tone: 'neutral', rem: 'First reminder 13 Dec' },
  { g: 'Paid', num: 'INV-0140', issued: 'Issued 14 Nov', client: 'Pindi Motors', what: 'Social media, November', amount: 'PKR 116,000', value: 116000, cur: 'PKR', due: '29 Nov 2026', dueNote: 'Paid 1 Dec · Raast', dueTone: 'success', status: 'Paid', tone: 'success', rem: 'Stopped · receipt sent' },
  { g: 'Paid', num: 'INV-0137', issued: 'Issued 6 Nov', client: 'Crescent Clinics', what: 'Clinic website, milestone 1', amount: 'PKR 431,520', value: 431520, cur: 'PKR', due: '21 Nov 2026', dueNote: 'Paid 28 Nov · card', dueTone: 'success', status: 'Paid', tone: 'success', rem: 'Stopped · receipt sent' },
  { g: 'Paid', num: 'INV-0138', issued: 'Issued 7 Nov', client: 'Rawal Builders', what: 'SEO retainer, November', amount: 'PKR 92,800', value: 92800, cur: 'PKR', due: '22 Nov 2026', dueNote: 'Paid 27 Nov · bank', dueTone: 'success', status: 'Paid', tone: 'success', rem: 'Stopped · receipt sent' },
];

/** Sales sees only their own clients (design: Bilal sees Zaitoon Foods and Desert Rose). */
const SALES_CLIENTS = ['Zaitoon Foods', 'Desert Rose Interiors'];
const fmt = (n: number) => n.toLocaleString('en-US');
const rowId = (r: Inv) => `${r.num}-${r.client}-${r.what}`;

/** Applies prototype choices (payments confirmed, drafts sent, payment recorded) to the list. */
function useInvoices(): Inv[] {
  const { get } = useTeam();
  const sent = get<string[]>('drafts.sent', []);
  const zaitoon = get<string>('pay.zaitoon', 'open');
  const kohsar = get<string>('pay.kohsar', 'open');
  const paid142 = get<boolean>('paid.INV-0142', false);
  const part142 = get<number>('partpaid.INV-0142', 0);
  let next = 156;
  return INVOICES.map((r) => {
    if (r.g === 'Drafts' && sent.includes(r.client)) {
      return { ...r, g: 'Sent' as Group, num: `INV-0${next++}`, issued: 'Issued 1 Dec', status: 'Sent', tone: 'neutral' as Tone, flag: undefined, rem: 'Sent just now · first reminder 13 Dec', dueNote: 'In 15 days', dueTone: undefined };
    }
    if (r.num === 'INV-0139' && zaitoon === 'confirmed') return { ...r, g: 'Paid' as Group, status: 'Paid', tone: 'success' as Tone, dueNote: 'Paid 30 Nov · Raast', dueTone: 'success' as const, flag: undefined, rem: 'Stopped · receipt sent', remInfo: false };
    if (r.num === 'INV-0139' && zaitoon === 'not-received') return { ...r, flag: 'Claim not received', flagTone: 'danger' as Tone, rem: 'Reminders back on · next 3 Dec', remInfo: false };
    if (r.num === 'INV-0146' && kohsar === 'confirmed') return { ...r, g: 'Paid' as Group, status: 'Paid', tone: 'success' as Tone, dueNote: 'Paid 1 Dec · bank · WHT PKR 5,800', dueTone: 'success' as const, flag: undefined, rem: 'Stopped · receipt sent', remInfo: false };
    if (r.num === 'INV-0146' && kohsar === 'not-received') return { ...r, flag: 'Claim not received', flagTone: 'danger' as Tone, rem: 'Reminders back on · next 3 Dec', remInfo: false };
    if (r.num === 'INV-0142' && paid142) return { ...r, g: 'Paid' as Group, status: 'Paid', tone: 'success' as Tone, dueNote: 'Paid 1 Dec · Raast', dueTone: 'success' as const, rem: 'Stopped · receipt sent' };
    if (r.num === 'INV-0142' && part142 > 0) return { ...r, status: 'Partially paid', tone: 'warning' as Tone, flag: `PKR ${fmt(part142)} received`, flagTone: 'info' as Tone, rem: 'Reminders on for the balance · next 8 Dec' };
    return r;
  });
}

/* ------------------------------------------------------------------ Invoices list */

function InvoicesList() {
  const { role, can, viewOnly, get, put, go } = useTeam();
  const toast = useToast();
  const access = can('invoices');
  const readOnly = viewOnly('invoices') || access !== true;
  const isSales = access === 'own clients';
  const all = useInvoices().filter((r) => !isSales || SALES_CLIENTS.includes(r.client));
  const hideDrafts = readOnly; // drafts are for Finance, Owner and Admin
  const sentNames = get<string[]>('drafts.sent', []);
  const [tab, setTab] = useState<'All' | Group>(hideDrafts || sentNames.length >= 2 ? 'All' : 'Drafts');
  const [q, setQ] = useState('');
  const [client, setClient] = useState('all');
  const [selected, setSelected] = useState<Set<string>>(new Set(['Jinnah Academy', 'Zaitoon Foods'].filter((c) => !sentNames.includes(c))));

  const visible = all.filter((r) => !(hideDrafts && r.g === 'Drafts'));
  const count = (g: 'All' | Group) => visible.filter((r) => g === 'All' || r.g === g).length;
  const rows = visible
    .filter((r) => tab === 'All' || r.g === tab)
    .filter((r) => client === 'all' || r.client === client)
    .filter((r) => !q || `${r.num} ${r.client} ${r.amount} ${r.value}`.toLowerCase().includes(q.toLowerCase()));

  const draftsLeft = all.filter((r) => r.g === 'Drafts');
  const sel = draftsLeft.filter((r) => selected.has(r.client) && !r.flag?.includes('Tax'));
  const send = (names: string[]) => {
    put('drafts.sent', Array.from(new Set([...sentNames, ...names])));
    setSelected(new Set());
    toast.success(`${names.length === 1 ? `${names[0]} invoice` : `${names.length} invoices`} sent on WhatsApp and email · reminders start automatically`);
  };

  const columns: Column<Inv>[] = [
    {
      key: 'num', header: 'Number', kind: 'id', cell: (r) => (
        <span className="tm-stack">
          {r.g === 'Drafts' ? <strong>{r.num}</strong> : <a href={`#/invoices/${r.num}`}>{r.num}</a>}
          <span className="tm-sub">{r.issued}</span>
        </span>
      ),
    },
    { key: 'client', header: 'Client', cell: (r) => <span className="tm-stack tm-wide"><strong>{r.client}</strong><span className="tm-sub">{r.what}</span></span> },
    { key: 'amount', header: 'Amount', kind: 'number', align: 'end', cell: (r) => r.amount },
    { key: 'due', header: 'Due', cell: (r) => <span className="tm-stack"><span>{r.due}</span><span className={`tm-sub ${r.dueTone ? `tm-${r.dueTone}` : ''}`}>{r.dueNote}</span></span> },
    {
      key: 'status', header: 'Status', cell: (r) => (
        <span className="tm-chips"><Badge tone={r.tone}>{r.status}</Badge>{r.flag && <Badge tone={r.flagTone} size="dense">{r.flag}</Badge>}</span>
      ),
    },
    { key: 'rem', header: 'Reminders', cell: (r) => <span className={r.remInfo ? 'tm-info tm-small' : 'tm-small'}>{r.rem}</span> },
  ];
  if (!readOnly) {
    columns.push({
      key: 'act', header: 'Actions', srHeader: 'Actions', cell: (r) => r.g === 'Drafts' ? (
        r.flag?.includes('Tax') ? <Button size="sm" onClick={() => toast.success('Opens the draft to add the missing tax rate.')}>Edit</Button>
          : <Button size="sm" variant="primary" onClick={() => send([r.client])}>Approve and send</Button>
      ) : (r.num === 'INV-0139' || r.num === 'INV-0146') && r.g !== 'Paid' && r.remInfo ? (
        <Button size="sm" onClick={() => go('/receivables')}>Confirm payment</Button>
      ) : r.g === 'Overdue' ? (
        <Button size="sm" onClick={() => go(`/invoices/${r.num}`)}>Open</Button>
      ) : null,
    });
  }

  const tabs: Array<['All' | Group, string]> = [['Drafts', 'Drafts to review'], ['Sent', 'Sent'], ['Overdue', 'Overdue'], ['Paid', 'Paid'], ['All', 'All']];
  const footer = {
    All: `Showing ${rows.length} of ${visible.length + 6} · 6 older paid invoices on the Paid tab`,
    Drafts: 'Drafts made by the system from milestones, unbilled work and change requests',
    Sent: `${count('Sent')} sent, not yet due`, Overdue: `${count('Overdue')} overdue`, Paid: `Showing ${count('Paid')} of ${count('Paid') + 6} paid this month`,
  }[tab];
  const toConfirm = ['pay.zaitoon', 'pay.kohsar'].filter((k) => get(k, 'open') === 'open').length;

  return (
    <TeamShell active="invoices">
      <div className="tm-page">
        <PageHeader
          title="Invoices"
          description={isSales ? 'Your clients · Zaitoon Foods and Desert Rose Interiors' : 'All clients · reminders run on −3, 0, +3, +7 and +14 days · you are told at +14 and +30'}
          actions={!readOnly ? (
            <>
              {toConfirm > 0 && <Button onClick={() => go('/receivables')}>Payments to confirm <Badge tone="info" size="dense">{toConfirm}</Badge></Button>}
              <Button onClick={() => toast.success('Unbilled work: time, expenses and milestones ready to invoice.')}>Unbilled work · PKR 420,000</Button>
              <Button variant="primary" leadingIcon={<Plus />} onClick={() => toast.success('New invoice opens the editor.')}>New invoice</Button>
            </>
          ) : undefined}
        />
        {readOnly && (
          <ReadOnlyNote>
            {isSales ? 'Read only. Nadia (Finance) sends and records invoices.'
              : role === 'viewer' ? 'Read only. You see every invoice; drafts and export are not offered.'
                : 'Read only. Managers see their teams’ clients. Nadia (Finance) sends and records invoices.'}
          </ReadOnlyNote>
        )}
        {!isSales && <div className="tm-kpis" role="group" aria-label="Totals">
          <KpiTile variant="compact" label="Outstanding" value="PKR 2,310,000" delta="8%" deltaVs="November" up={false} good note="13 invoices · plus AED 12,600 (1)"
            segments={[{ value: 1700000, tone: 'good', label: 'Not yet due PKR 1,700,000' }, { value: 610000, tone: 'danger', label: 'Overdue PKR 610,000' }]} href={can('receivables') ? '#/receivables' : undefined} />
          <KpiTile variant="compact" label="Overdue" value="PKR 610,000" tone="danger" delta="9%" deltaVs="November" up good={false} note="3 invoices · oldest 21 days"
            progress={26} progressText="26% of outstanding is overdue" filter selected={tab === 'Overdue'} onClick={() => setTab(tab === 'Overdue' ? 'All' : 'Overdue')} />
          <KpiTile variant="compact" label="Due in next 7 days" value="PKR 522,000" note="3 invoices · plus AED 12,600" progress={23} progressText="23% of outstanding falls due by 8 Dec" />
          <KpiTile variant="compact" label="Collected this month" value="PKR 3,950,000" tone="good" delta="12%" deltaVs="November" up good note="9 invoices paid"
            filter selected={tab === 'Paid'} onClick={() => setTab(tab === 'Paid' ? 'All' : 'Paid')} />
          {!hideDrafts && (
            <KpiTile variant="compact" label="Drafts to review" value={`PKR ${fmt(draftsLeft.reduce((a, r) => a + r.value, 0))}`}
              note={draftsLeft.length ? `${draftsLeft.length} draft${draftsLeft.length === 1 ? '' : 's'} · ${draftsLeft.some((r) => r.flag?.includes('Tax')) ? '1 needs a tax rate' : 'all ready'}` : 'All sent'}
              filter selected={tab === 'Drafts'} onClick={() => setTab(tab === 'Drafts' ? 'All' : 'Drafts')} />
          )}
        </div>}
        <Tabs value={tab} onValueChange={(v) => setTab(v as 'All' | Group)}>
          <TabsList aria-label="Invoice status">
            {tabs.filter(([k]) => !(hideDrafts && k === 'Drafts')).map(([k, label]) => (
              <TabsTrigger key={k} value={k} count={count(k)} countTone={k === 'Overdue' ? 'danger' : 'neutral'}>{label}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <DataTable<Inv>
          label="Invoices"
          rows={rows}
          getRowId={rowId}
          columns={columns}
          pinFirstColumn
          toolbar={
            <TableToolbar>
              <SearchInput placeholder="Number, client or amount" value={q} onValueChange={setQ} aria-label="Search invoices" />
              <div className="tm-filter">
                <Select aria-label="Client" value={client} onValueChange={setClient}
                  options={[{ value: 'all', label: 'All clients' }, ...Array.from(new Set(all.map((r) => r.client))).map((c) => ({ value: c, label: c }))]} />
              </div>
              <div className="tm-filter">
                <Select aria-label="Currency" defaultValue="both" options={[{ value: 'both', label: 'PKR and AED' }, { value: 'pkr', label: 'PKR only' }, { value: 'aed', label: 'AED only' }]} />
              </div>
              <div className="tm-filter">
                <Select aria-label="Issued" defaultValue="90" options={[{ value: '90', label: 'Issued: last 90 days' }, { value: 'm', label: 'This month' }, { value: 'lm', label: 'Last month' }, { value: 'c', label: 'Custom range' }]} />
              </div>
              {role !== 'viewer' && <Button leadingIcon={<Download />} onClick={() => toast.success('CSV export started.')}>Export CSV</Button>}
            </TableToolbar>
          }
          bulkBar={!readOnly && sel.length > 0 && (tab === 'All' || tab === 'Drafts') ? (
            <BulkBar
              count={sel.length}
              summary={`PKR ${fmt(sel.reduce((a, r) => a + r.value, 0))}`}
              onClear={() => setSelected(new Set())}
              actions={<><Button size="sm" onClick={() => toast.success('PDFs downloaded.')}>Download PDFs</Button><Button size="sm" variant="primary" leadingIcon={<Send />} onClick={() => send(sel.map((r) => r.client))}>Send {sel.length} invoice{sel.length === 1 ? '' : 's'}</Button></>}
            />
          ) : undefined}
          selectable={!readOnly && (tab === 'Drafts' || tab === 'All') && draftsLeft.length > 0}
          selected={new Set(draftsLeft.filter((d) => selected.has(d.client)).map(rowId))}
          onSelectedChange={(ids) => setSelected(new Set(draftsLeft.filter((d) => ids.has(rowId(d))).map((d) => d.client)))}
          rowLabel={(r) => `Select ${r.client} draft`}
          empty={<div className="tm-empty"><strong>No invoices in this view</strong><span>Try another tab or clear the filters.</span><Button onClick={() => { setTab('All'); setQ(''); setClient('all'); }}>Clear filters</Button></div>}
          footer={<span className="tm-sub tm-foot">{footer} · Amounts include sales tax · AED invoices are never added into PKR totals</span>}
        />
        {!readOnly && draftsLeft.some((r) => r.flag?.includes('Tax') && selected.has(r.client)) && (
          <p className="tm-sub">Al Noor draft skipped: 1 line has no tax rate.</p>
        )}
      </div>
    </TeamShell>
  );
}

/* ------------------------------------------------------------------ Invoice detail + Record payment */

const TIMELINE_142 = [
  { what: 'Created from milestone 2', when: '9 Nov · by the system, reviewed by Finance', tone: 'good' },
  { what: 'Sent on WhatsApp and email', when: '9 Nov 10:12 · delivered', tone: 'good' },
  { what: 'Reminder: due in 3 days', when: '21 Nov · delivered', tone: 'good' },
  { what: 'Reminder: due today', when: '24 Nov · delivered, not opened', tone: 'warn' },
  { what: 'Reminder: 7 days overdue', when: '1 Dec 09:00 · opened by Dr. Imran', tone: 'danger' },
  { what: 'Next: 14 days overdue, owner told', when: 'Scheduled 8 Dec · stops when paid or disputed', tone: 'next' },
  { what: 'Then: 30 days overdue, escalation to Ayesha', when: '24 Dec · call, pause work or write off', tone: 'next' },
];

function InvoiceDetail({ num, paying }: { num: string; paying: boolean }) {
  const { can, viewOnly, get, put, go } = useTeam();
  const toast = useToast();
  const list = useInvoices();
  const inv = list.find((r) => r.num === num);
  const access = can('invoices');
  const readOnly = viewOnly('invoices') || access !== true;
  if (!inv || (access === 'own clients' && !SALES_CLIENTS.includes(inv.client))) {
    return (
      <TeamShell active="invoices">
        <div className="team-noaccess">
          <h1>This page isn&apos;t available</h1>
          <p>It may have been deleted or moved, or your role doesn&apos;t include it. If someone sent you this link, ask them or Ayesha Khan (Owner) for access.</p>
          <code>coconutstudio.coconutos.app/invoices/{num}</code>
          <a className="cos-btn cos-btn--primary cos-btn--md" href="#/invoices">Go to Invoices</a>
        </div>
      </TeamShell>
    );
  }
  const is142 = num === 'INV-0142';
  const paid = inv.g === 'Paid';
  const part = is142 ? get<number>('partpaid.INV-0142', 0) : 0;
  const reminded = get<boolean>(`reminder.${num}`, false);
  const sub = inv.cur === 'PKR' ? Math.round(inv.value / 1.16) : inv.value;
  const tax = inv.value - sub;
  const paidAmount = paid ? inv.value : part;
  const pct = Math.round((paidAmount / inv.value) * 100);
  const bill = is142 ? { name: 'Al Noor Dental (Pvt) Ltd', attn: 'Attn. Dr. Imran Shah · Gulberg III, Lahore' } : { name: inv.client, attn: 'Billing contact on file' };
  const statusText = paid ? 'Paid' : part ? 'Partially paid' : inv.g === 'Overdue' ? `Overdue ${inv.dueNote.replace(' overdue', '')}` : inv.status;
  const timeline = is142
    ? [
      ...(paid || part ? [{ what: paid ? 'Payment recorded · PKR 240,000' : `Part payment recorded · PKR ${fmt(part)}`, when: 'Just now · Raast · receipt RCT-0098', tone: 'good' }] : []),
      ...(reminded ? [{ what: 'Reminder sent now', when: 'Just now · WhatsApp and email', tone: 'good' }] : []),
      ...TIMELINE_142,
    ]
    : [{ what: inv.g === 'Paid' ? 'Paid' : 'Sent on WhatsApp and email', when: `${inv.issued.replace('Issued ', '')} · ${inv.rem}`, tone: 'good' }];

  return (
    <TeamShell active="invoices">
      <div className="tm-page">
        <PageHeader
          back={<nav aria-label="Breadcrumb" className="tm-crumb"><a href="#/invoices">Invoices</a> / {num}</nav>}
          title={<span className="tm-title">{num} · {inv.client} <Badge tone={paid ? 'success' : part ? 'warning' : inv.tone}>{statusText}</Badge></span>}
          actions={
            <>
              <Button leadingIcon={<FileText />} onClick={() => toast.success('PDF downloaded.')}>PDF</Button>
              {!paid && <Button leadingIcon={<Copy />} onClick={() => toast.success('Payment link copied.')}>Copy payment link</Button>}
              {!readOnly && !paid && (
                <Button onClick={() => { put(`reminder.${num}`, true); toast.success(`Reminder sent to ${is142 ? 'Dr. Imran Shah' : inv.client} on WhatsApp and email.`); }} disabled={reminded}>
                  {reminded ? 'Reminder sent' : 'Send reminder now'}
                </Button>
              )}
              {!readOnly && !paid && (
                <Menu label="More actions" align="end" trigger={<Button aria-label="More actions: Mark disputed, Void, Credit note" leadingIcon={<MoreHorizontal />}>More</Button>}>
                  <MenuItem onSelect={() => toast.success('Marked disputed · reminders paused.')}>Mark disputed</MenuItem>
                  <MenuItem tone="danger" onSelect={() => toast.success('Void asks for a reason first.')}>Void invoice</MenuItem>
                  <MenuItem disabled description="Only once paid">Credit note</MenuItem>
                </Menu>
              )}
              {!readOnly && !paid && <Button variant="primary" onClick={() => go(`/invoices/${num}/payment`)}>Record payment</Button>}
            </>
          }
        />
        {readOnly && <ReadOnlyNote>Read only. Nadia (Finance) sends and records invoices.</ReadOnlyNote>}
        <div className="tm-inv">
          <Card className="tm-doc" aria-label="Invoice document">
            <div className="tm-doc__head">
              <span className="tm-doc__logo" aria-hidden="true">C</span>
              <div className="tm-stack tm-grow"><strong>Coconut Studio</strong><span className="tm-sub">Office 4, Blue Area, Islamabad · NTN 1234567-8</span></div>
              <div className="tm-stack tm-doc__no"><span className="tm-sub">Invoice</span><strong>{num}</strong><span className="tm-sub">{inv.issued} 2026 · due {inv.due}</span></div>
            </div>
            <div className="tm-stack"><span className="tm-sub">Bill to</span><strong>{bill.name}</strong><span className="tm-sub">{bill.attn}</span></div>
            <table className="tm-lines">
              <thead><tr><th>Description</th><th className="tm-num">Amount</th></tr></thead>
              <tbody>
                <tr>
                  <td>{is142 ? 'Patient app, milestone 2: booking and reminders' : inv.what}{is142 && <span className="tm-sub tm-block">Project: Al Noor patient app · 35% of PKR 591,134</span>}</td>
                  <td className="tm-num">{inv.cur} {fmt(sub)}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr><td>Subtotal</td><td className="tm-num">{inv.cur} {fmt(sub)}</td></tr>
                {inv.cur === 'PKR' && <tr><td>Sales tax 16%</td><td className="tm-num">PKR {fmt(tax)}</td></tr>}
                <tr className="tm-lines__total"><td>Amount due</td><td className="tm-num">{inv.amount}</td></tr>
              </tfoot>
            </table>
            <div className="tm-paybox">
              <div><strong>Pay online</strong><span className="tm-sub tm-block">Card or wallet through Safepay, from the link in your message</span></div>
              <div><strong>Bank transfer or Raast</strong><span className="tm-sub tm-block">Meezan Bank · Coconut Studio · PK36 MEZN 0000 0012 3456 7890 · Raast ID 0300 1234567</span></div>
            </div>
          </Card>
          <aside className="tm-side" aria-label="Invoice activity">
            {is142 && !paid && !readOnly && (
              <AISuggestion actions={<><Button size="sm" onClick={() => toast.success('Personal WhatsApp message to Dr. Imran opened for review.')}>Review message</Button><Button size="sm" onClick={() => toast.success('Call logged on the client timeline.')}>Log a call</Button></>}>
                Dr. Imran opened the invoice yesterday but has not paid. He usually pays within 3 days of a phone call. Suggest calling today; a personal WhatsApp message is drafted if you prefer.
              </AISuggestion>
            )}
            <Card>
              <CardHeader title="Payments" action={!readOnly && !paid ? <a href={`#/invoices/${num}/payment`}>Record payment</a> : undefined} />
              <div className="tm-card-body">
                <Progress value={pct} warnAt={null} label={paidAmount ? `Paid ${inv.cur} ${fmt(paidAmount)}` : 'No payments yet'}
                  valueText={`${inv.cur} ${fmt(paidAmount)} of ${fmt(inv.value)}`} aria-label={`Paid ${pct}%`} />
                <div className="tm-row"><span>Balance</span><strong>{inv.cur} {fmt(inv.value - paidAmount)}</strong></div>
                <p className="tm-sub">Credit notes: none. A credit note can only be raised once the invoice is paid; an unpaid invoice is voided instead.</p>
              </div>
            </Card>
            <Card>
              <CardHeader title="Timeline" />
              <ol className="tm-timeline">
                {timeline.map((e) => (
                  <li key={e.what + e.when} className={`tm-timeline__${e.tone}`}><strong>{e.what}</strong><span className="tm-sub">{e.when}</span></li>
                ))}
              </ol>
            </Card>
          </aside>
        </div>
      </div>
      {paying && !readOnly && !paid && (
        <RecordPayment inv={inv} paidSoFar={part} onClose={() => go(`/invoices/${num}`)} onSave={(amount) => {
          const total = part + amount;
          if (total >= inv.value) { put(`paid.${num}`, true); put(`partpaid.${num}`, 0); } else put(`partpaid.${num}`, total);
          toast.success(`Payment of ${inv.cur} ${fmt(amount)} recorded · receipt RCT-0098 sent`);
          go(`/invoices/${num}`);
        }} />
      )}
    </TeamShell>
  );
}

const METHODS = [
  { key: 'card', label: 'Card', sub: 'via Safepay', ref: 'Safepay payment ID', val: 'SP-26120118-7731', into: 'Safepay balance' },
  { key: 'bank', label: 'Bank transfer', sub: 'IBAN', ref: 'Bank reference', val: 'FT26335M8841', into: 'Meezan Bank · Coconut Studio' },
  { key: 'raast', label: 'Raast', sub: 'instant', ref: 'Raast transaction ID', val: '4471 9902 1186', into: 'Meezan Bank · Coconut Studio' },
  { key: 'cash', label: 'Cash', sub: 'at office', ref: 'Receipt book number', val: 'Book 3, page 41', into: 'Cash in office' },
];

/** Design: RecordPayment. Dialog over the invoice. */
function RecordPayment({ inv, paidSoFar, onClose, onSave }: { inv: Inv; paidSoFar: number; onClose: () => void; onSave: (amount: number) => void }) {
  const balance = inv.value - paidSoFar;
  const [amount, setAmount] = useState<number | null>(Math.min(120000, balance));
  const [method, setMethod] = useState('raast');
  const [keepReminders, setKeep] = useState(true);
  const [receipt, setReceipt] = useState(true);
  const m = METHODS.find((x) => x.key === method)!;
  const a = amount ?? 0;
  const partial = a > 0 && a < balance;
  const tooMuch = a > balance;
  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      size="lg"
      title="Record a payment"
      description={`${inv.num} · ${inv.client} · total ${inv.amount} · paid so far ${inv.cur} ${fmt(paidSoFar)}`}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={!a || tooMuch} onClick={() => onSave(a)}>Record {inv.cur} {fmt(a)}</Button>
        </>
      }
    >
      <div className="tm-form">
        <Field label="Amount received" hint={<>Balance {inv.cur} {fmt(balance)} · <button type="button" className="tm-link" onClick={() => setAmount(balance)}>Pay full balance</button></>} error={tooMuch ? `More than the balance of ${inv.cur} ${fmt(balance)}` : undefined}>
          <MoneyInput currency={inv.cur} value={amount} onValueChange={setAmount} />
        </Field>
        <Field label="Date received" hint="Can't be in a locked month (October or earlier)">
          <Input defaultValue="1 Dec 2026" />
        </Field>
        <div className="tm-field-full">
          <span className="tm-label" id="pm-label">Method</span>
          <div className="tm-methods" role="radiogroup" aria-labelledby="pm-label">
            {METHODS.map((x) => (
              <button key={x.key} type="button" role="radio" aria-checked={x.key === method} className={x.key === method ? 'tm-method tm-method--on' : 'tm-method'} onClick={() => setMethod(x.key)}>
                <strong>{x.label}</strong><span>{x.sub}</span>
              </button>
            ))}
          </div>
        </div>
        <Field label={m.ref}><Input key={m.key} defaultValue={m.val} /></Field>
        <Field label="Received into">
          <Select key={m.key} aria-label="Received into" defaultValue={m.into} options={['Meezan Bank · Coconut Studio', 'Safepay balance', 'Cash in office'].map((v) => ({ value: v, label: v }))} />
        </Field>
        <div className="tm-field-full tm-proof"><FileText aria-hidden="true" /><span className="tm-grow"><strong>raast-alnoor-1dec.png</strong> · 212 KB · proof attached</span><Button size="sm">Replace</Button></div>
        {partial && (
          <div className="tm-field-full tm-part" aria-label="Part payment">
            <div className="tm-row"><strong>This is a part payment</strong><span className="tm-sub">Becomes Partially paid</span></div>
            <div className="tm-row"><span>Invoice total</span><span>{inv.amount}</span></div>
            <div className="tm-row"><span>This payment</span><span>{inv.cur} {fmt(a)}</span></div>
            <div className="tm-row"><strong>Balance after</strong><strong>{inv.cur} {fmt(balance - a)}</strong></div>
            <Checkbox checked={keepReminders} onCheckedChange={(v) => setKeep(!!v)} label="Keep reminders on for the balance (next 8 Dec, Ayesha told at +14 days)" />
          </div>
        )}
        <div className="tm-field-full" aria-label="Receipt">
          <Checkbox checked={receipt} onCheckedChange={(v) => setReceipt(!!v)} label="Send a receipt to Dr. Imran Shah"
            description={`Receipt RCT-0098 on WhatsApp (+92 321 444 0192) and email: "We have received ${inv.cur} ${fmt(a)} for ${inv.num}, thank you.${partial ? ` Balance ${inv.cur} ${fmt(balance - a)} is due now.` : ''}"`} />
        </div>
        <div className="tm-field-full">
          <Field label="Internal note" optional><Input placeholder="Dr. Imran said the rest comes after the 15th." /></Field>
          <span className="tm-sub">Recorded payments can be reversed, not deleted · listed under Payments on the invoice</span>
        </div>
      </div>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ Receivables */

const CLIENTS = [
  { name: 'Zaitoon Foods', sub: 'Karachi · 3 invoices · owner Bilal', cur: '290,000', d30: '370,000', total: '660,000', esc: 'Owner told', tone: 'danger' as Tone, escNote: 'INV-0128 at +14 on 24 Nov · next +30 on 10 Dec', lastPay: '12 Oct', lastNote: 'PKR 145,000 · bank', h: 48 },
  { name: 'Al Noor Dental', sub: 'Lahore · 1 invoice · health 42', cur: '–', d30: '240,000', total: '240,000', esc: 'Reminders running', tone: 'warning' as Tone, escNote: '+7 sent today · owner told at +14 on 8 Dec', lastPay: '20 Nov', lastNote: 'PKR 23,200 · Raast', h: 42 },
  { name: 'Habib Pharma', sub: 'Karachi · 2 invoices', cur: '429,200', d30: '–', total: '429,200', esc: 'Not due', tone: 'neutral' as Tone, escNote: 'First due 9 Dec', lastPay: '18 Nov', lastNote: 'PKR 96,000 · bank', h: 81 },
  { name: 'Saffron Bistro', sub: 'Lahore · 2 invoices', cur: '412,400', d30: '–', total: '412,400', esc: 'Not due', tone: 'neutral' as Tone, escNote: 'First due 8 Dec', lastPay: '25 Nov', lastNote: 'PKR 174,000 · card', h: 76 },
  { name: 'Jinnah Academy', sub: 'Rawalpindi · 1 invoice', cur: '232,000', d30: '–', total: '232,000', esc: 'Not due', tone: 'neutral' as Tone, escNote: 'Due 10 Dec', lastPay: '16 Nov', lastNote: 'PKR 120,000 · bank', h: 70 },
  { name: 'Kohsar Realty', sub: 'Islamabad · 2 invoices', cur: '127,600', d30: '–', total: '127,600', esc: 'Claim to confirm', tone: 'info' as Tone, escNote: 'PKR 52,200 claimed for INV-0146', lastPay: '4 Nov', lastNote: 'PKR 58,000 · bank', h: 64 },
  { name: 'Pindi Motors', sub: 'Rawalpindi · 1 invoice', cur: '116,000', d30: '–', total: '116,000', esc: 'Not due', tone: 'neutral' as Tone, escNote: 'Due 13 Dec · usually pays early', lastPay: '1 Dec', lastNote: 'PKR 116,000 · Raast', h: 88 },
  { name: 'Rawal Builders', sub: 'Islamabad · 1 invoice', cur: '92,800', d30: '–', total: '92,800', esc: 'Not due', tone: 'neutral' as Tone, escNote: 'Due 12 Dec', lastPay: '27 Nov', lastNote: 'PKR 92,800 · bank', h: 79 },
];
type RClient = (typeof CLIENTS)[number];
const health = (h: number) => (h >= 70 ? { label: 'Healthy', tone: 'success' as Tone } : h >= 50 ? { label: 'Watch', tone: 'warning' as Tone } : { label: 'At risk', tone: 'danger' as Tone });

const TRANSFERS = [
  { key: 'pay.zaitoon', client: 'Zaitoon Foods', amount: 'PKR 56,800', inv: 'INV-0139', detail: '9 days overdue · Raast 30 Nov 18:42 · purpose "INV-0139"', file: 'raast-receipt.jpg', note: 'Reminders paused while you check', chip: 'Amount matches', tone: 'success' as Tone },
  { key: 'pay.kohsar', client: 'Kohsar Realty', amount: 'PKR 52,200', inv: 'INV-0146', detail: 'invoice PKR 58,000 · bank transfer 1 Dec 09:58 to Meezan', file: 'wht-certificate-nov.pdf', note: '10% withholding tax deducted, certificate attached', chip: 'PKR 5,800 short', tone: 'warning' as Tone },
];

function Receivables() {
  const { role, viewOnly, get, put } = useTeam();
  const toast = useToast();
  const readOnly = viewOnly('receivables');
  const [cur, setCur] = useState<'PKR' | 'AED'>('PKR');
  const [sort, setSort] = useState('overdue');
  const [planned, setPlanned] = useState(false);
  const clients = useMemo(() => {
    const c = [...CLIENTS];
    if (sort === 'total') c.sort((a, b) => Number(b.total.replace(/,/g, '')) - Number(a.total.replace(/,/g, '')));
    if (sort === 'name') c.sort((a, b) => a.name.localeCompare(b.name));
    return c;
  }, [sort]);
  const kohsar = get<string>('pay.kohsar', 'open');

  const cols: Column<RClient>[] = [
    { key: 'name', header: 'Client', cell: (c) => <span className="tm-stack tm-wide"><strong>{c.name}</strong><span className="tm-sub">{c.sub}</span></span> },
    { key: 'cur', header: 'Current', kind: 'number', align: 'end' },
    { key: 'd30', header: '1–30', kind: 'number', align: 'end', cell: (c) => <span className={c.d30 === '–' ? '' : 'tm-warning'}>{c.d30}</span> },
    { key: 'd60', header: '31–60', kind: 'number', align: 'end', cell: () => '–' },
    { key: 'd90', header: '61–90', kind: 'number', align: 'end', cell: () => '–' },
    { key: 'd91', header: '90+', kind: 'number', align: 'end', cell: () => '–' },
    { key: 'total', header: 'Total', kind: 'number', align: 'end' },
    { key: 'last', header: 'Last payment', cell: (c) => <span className="tm-stack"><span>{c.lastPay}</span><span className="tm-sub">{c.lastNote}</span></span> },
    { key: 'health', header: 'Health', cell: (c) => <Badge tone={health(c.h).tone}>{c.h} {health(c.h).label}</Badge> },
    {
      key: 'esc', header: 'Escalation', cell: (c) => {
        const done = c.name === 'Kohsar Realty' && kohsar === 'confirmed';
        return <span className="tm-stack"><Badge tone={done ? 'success' : c.tone}>{done ? 'Confirmed' : c.esc}</Badge><span className="tm-sub">{done ? 'INV-0146 paid with withholding tax' : c.escNote}</span></span>;
      },
    },
  ];
  if (!readOnly) cols.push({ key: 'act', header: 'Actions', srHeader: 'Actions', cell: (c) => <Button size="sm" onClick={() => toast.success(`Statement sent to ${c.name}.`)}>Send statement</Button> });

  const toConfirm = TRANSFERS.filter((t) => get(t.key, 'open') === 'open');

  return (
    <TeamShell active="receivables">
      <div className="tm-page">
        <PageHeader
          title="Receivables"
          description="What clients owe, by how late it is · as of Tuesday 1 Dec 2026, 14:20"
          actions={
            <>
              <div className="tm-seg" role="group" aria-label="Currency">
                {(['PKR', 'AED'] as const).map((c) => <button key={c} type="button" aria-pressed={cur === c} onClick={() => setCur(c)}>{c}</button>)}
              </div>
              <div className="tm-filter"><Select aria-label="Owner" defaultValue="all" options={[{ value: 'all', label: 'All client owners' }, ...['Ayesha Khan', 'Bilal Ahmed', 'Sara Javed'].map((v) => ({ value: v, label: v }))]} /></div>
              {!readOnly && <Button leadingIcon={<Download />} onClick={() => toast.success('Export started.')}>Export</Button>}
              {!readOnly && <Button variant="primary" onClick={() => toast.success('Statements sent to Zaitoon Foods and Al Noor Dental.')}>Send statements to 2 overdue clients</Button>}
            </>
          }
        />
        {readOnly && <ReadOnlyNote>{role === 'viewer' ? 'Read only. No Send or Export.' : 'Read only.'}</ReadOnlyNote>}

        {!readOnly && (
          <Card as="section" aria-labelledby="ptc">
            <CardHeader title={<span id="ptc">Payments to confirm</span>} count={toConfirm.length || undefined} countTone="warning" />
            <div className="tm-card-body">
              <p className="tm-sub">Check your Meezan Bank statement or Raast app, then confirm</p>
              <ul className="tm-list">
                {TRANSFERS.map((t) => {
                  const st = get<string>(t.key, 'open');
                  return (
                    <li key={t.key} className="tm-transfer">
                      <div className="tm-stack tm-grow">
                        <strong>{t.client} · {t.amount}</strong>
                        <span className="tm-sub">{t.inv} · {t.detail} · <a href="#/receivables" onClick={(e) => { e.preventDefault(); toast.success(`${t.file} opened.`); }}>{t.file}</a></span>
                        <span className="tm-chips"><Badge tone={t.tone} size="dense">{t.chip}</Badge><span className="tm-sub">{t.note}</span></span>
                      </div>
                      {st === 'open' ? (
                        <div className="tm-actions">
                          <Button variant="primary" onClick={() => { put(t.key, 'confirmed'); toast.success(`${t.inv} marked paid · receipt sent to ${t.client}.`); }}>Confirm received</Button>
                          <Button onClick={() => { put(t.key, 'not-received'); toast.success(`${t.client} told the payment hasn't arrived · reminders back on.`); }}>Not received</Button>
                        </div>
                      ) : (
                        <div className="tm-actions">
                          <Badge tone={st === 'confirmed' ? 'success' : 'danger'}>{st === 'confirmed' ? 'Confirmed' : 'Not received'}</Badge>
                          <Button size="sm" variant="ghost" onClick={() => put(t.key, 'open')}>Undo</Button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </Card>
        )}

        <section className="tm-section" aria-labelledby="ageing">
          <div className="tm-section__head"><h2 id="ageing">Ageing, {cur}</h2><span className="tm-sub">{cur === 'PKR' ? 'PKR 2,310,000 open across 13 invoices · days counted from the due date' : 'AED 12,600 open across 1 invoice · never added into PKR totals'}</span></div>
          {cur === 'PKR' ? (
            <>
              <div className="tm-kpis tm-kpis--5">
                <KpiTile variant="compact" size="sm" label="Current, not due" value="PKR 1,700,000" note="10 invoices" progress={74} progressText="74% of open receivables" />
                <KpiTile variant="compact" size="sm" label="1–30 days late" value="PKR 610,000" tone="warn" note="3 invoices · 2 clients" delta="9%" deltaVs="November" up good={false} progress={26} progressText="26% of open receivables" />
                <KpiTile variant="compact" size="sm" label="31–60 days late" value="PKR 0" tone="muted" note="None" progress={0} progressText="0% of open receivables" />
                <KpiTile variant="compact" size="sm" label="61–90 days late" value="PKR 0" tone="muted" note="None" progress={0} progressText="0% of open receivables" />
                <KpiTile variant="compact" size="sm" label="90+ days late" value="PKR 0" tone="muted" note="None" progress={0} progressText="0% of open receivables" />
              </div>
              <div className="tm-ageing" role="img" aria-label="Ageing: current PKR 1,700,000 is 74%, 1 to 30 days PKR 610,000 is 26%, nothing older than 30 days">
                <span style={{ flex: 74 }} className="tm-ageing__cur">Current · 74%</span>
                <span style={{ flex: 26 }} className="tm-ageing__late">1–30 days · 26%</span>
              </div>
              <p className="tm-sub">Nothing is older than 30 days. The oldest is INV-0128 for Zaitoon Foods, 21 days late. Average time to pay over the last 90 days: 18 days.</p>
            </>
          ) : (
            <Card><div className="tm-card-body"><div className="tm-row"><span><strong>Desert Rose Interiors</strong> · AED · Dubai · INV-0147</span><strong>AED 12,600</strong></div><p className="tm-sub">Last payment 9 Nov · AED 12,600 · card · 72 Healthy · Not due · Due 6 Dec · viewed 2 times</p></div></Card>
          )}
        </section>

        {cur === 'PKR' && (
          <DataTable<RClient>
            label="Receivables by client"
            rows={clients}
            getRowId={(c) => c.name}
            columns={cols}
            pinFirstColumn
            toolbar={
              <TableToolbar>
                <h2 className="tm-h2">By client · 8 with open invoices</h2>
                <div className="tm-filter"><Select aria-label="Sort" value={sort} onValueChange={setSort} options={[{ value: 'overdue', label: 'Sort: most overdue first' }, { value: 'total', label: 'Largest total' }, { value: 'name', label: 'Client name' }]} /></div>
              </TableToolbar>
            }
            footer={<span className="tm-sub tm-foot">Total PKR · current 1,700,000 · 1–30 days 610,000 · older 0 · total 2,310,000</span>}
          />
        )}

        {!readOnly && (
          <Card as="section">
            <CardHeader title="Follow-up plan" />
            <div className="tm-card-body">
              <p className="tm-sub">Suggested by AI from payment history · you choose what happens</p>
              <ul className="tm-list">
                {[
                  { client: 'Zaitoon Foods', text: 'confirm the PKR 56,800 Raast claim, then call Kamran about INV-0128 (PKR 313,200). Ayesha was told on 24 Nov.', who: 'Bilal Ahmed', date: 'Tue 1 Dec' },
                  { client: 'Al Noor Dental', text: 'Dr. Imran opened the +7 reminder this morning. A call usually gets payment within 3 days.', who: 'Nadia Iqbal', date: 'Wed 2 Dec' },
                  { client: 'Kohsar Realty', text: 'confirm the transfer with 10% withholding tax.', who: 'Nadia Iqbal', date: 'Tue 1 Dec' },
                ].map((p) => (
                  <li key={p.client} className="tm-plan">
                    <span className="tm-grow"><strong>{p.client}:</strong> {p.text}</span>
                    <div className="tm-filter"><Select aria-label={`Assign ${p.client} follow-up to`} defaultValue={p.who} options={['Nadia Iqbal', 'Ayesha Khan', 'Bilal Ahmed', 'Sara Javed'].map((v) => ({ value: v, label: v }))} /></div>
                    <div className="tm-date"><Input aria-label={`${p.client} follow-up date`} defaultValue={p.date} /></div>
                  </li>
                ))}
              </ul>
              <div className="tm-actions">
                <Button variant="primary" disabled={planned} onClick={() => { setPlanned(true); toast.success('3 follow-ups planned · they show on each person’s Today.'); }}>{planned ? 'Planned' : 'Plan 3 follow-ups'}</Button>
                <Button>Edit plan</Button>
              </div>
              <p className="tm-sub">Each follow-up goes to the person&apos;s Today on that date and onto the client timeline.</p>
            </div>
          </Card>
        )}

        <Card as="section">
          <CardHeader title="Escalation rules" />
          <dl className="tm-dl">
            <dt>Reminders to client</dt><dd>−3, 0, +3, +7, +14, +30 days</dd>
            <dt>Owner told</dt><dd>+14 days</dd>
            <dt>+30 days</dt><dd>Escalation for Ayesha: call, pause work or write off</dd>
            <dt>Paused when</dt><dd>a transfer is claimed or the invoice is disputed</dd>
          </dl>
        </Card>
      </div>
    </TeamShell>
  );
}

/* ------------------------------------------------------------------ Expenses */

type ExpStatus = 'todo' | 'ok' | 'auto' | 'paid' | 'no';
interface Exp { id: string; date: string; who: string; role: string; vendor: string; what: string; cat: string; bill: string; billNote?: string; amount: string; receipt: string; s: ExpStatus; sNote: string; link?: string }

const EXPENSES: Exp[] = [
  // Hamza's billable claim from Today (Finance): "Stock photos for the Crescent Clinics website · billable · receipt attached · 30 Nov · PKR 18,500".
  { id: 'photos', date: '30 Nov', who: 'Hamza Ali', role: 'Member', vendor: 'Shutterstock', what: 'Stock photos for the Crescent Clinics website', cat: 'Production', bill: 'Crescent Clinics website', billNote: 'Billable', amount: 'PKR 18,500', receipt: 'Attached', s: 'todo', sNote: 'Company card' },
  { id: 'e1', date: '30 Nov', who: 'Hamza Ali', role: 'Member', vendor: 'PTCL Flash Fiber', what: 'Home internet for remote work, November', cat: 'Office', bill: 'Not billable', amount: 'PKR 8,999', receipt: 'AI read', s: 'todo', sNote: 'Own money · reimburse' },
  { id: 'e2', date: '28 Nov', who: 'Hamza Ali', role: 'Member', vendor: 'Daraz', what: 'Wacom pen nibs and drawing glove', cat: 'Office', bill: 'Not billable', amount: 'PKR 6,450', receipt: 'AI read', s: 'todo', sNote: 'Own money · reimburse' },
  { id: 'e3', date: '27 Nov', who: 'Usman Tariq', role: 'Member', vendor: 'PIA', what: 'Islamabad to Lahore, app handover at Al Noor', cat: 'Travel', bill: 'Al Noor patient app', billNote: 'Billable at cost', amount: 'PKR 24,300', receipt: 'AI read', s: 'todo', sNote: 'Company card' },
  { id: 'e4', date: '26 Nov', who: 'Sara Javed', role: 'Manager', vendor: 'Envato Elements', what: 'Stock photos, clinic interiors · paid USD 35.00 at 280.00', cat: 'Software', bill: 'Crescent Clinics website', billNote: 'Billable + 10%', amount: 'PKR 9,800', receipt: 'Attached', s: 'todo', sNote: 'Company card' },
  { id: 'e5', date: '25 Nov', who: 'Sara Javed', role: 'Manager', vendor: 'Kolachi Restaurant', what: 'Design review lunch with Crescent Clinics', cat: 'Marketing', bill: 'Not billable', amount: 'PKR 7,200', receipt: 'AI read', s: 'todo', sNote: 'Own money · reimburse' },
  { id: 'e6', date: '21 Nov', who: 'Nadia Iqbal', role: 'Finance', vendor: 'Apple', what: 'Apple developer account, 1 year', cat: 'Software', bill: 'Al Noor patient app', billNote: 'On draft invoice', amount: 'PKR 27,800', receipt: 'Attached', s: 'auto', sNote: 'Finance submitted', link: 'Open draft' },
  { id: 'e7', date: '18 Nov', who: 'Usman Tariq', role: 'Member', vendor: 'Jazz Business', what: 'SMS gateway credits, 20,000 messages', cat: 'Software', bill: 'Al Noor patient app', billNote: 'On draft invoice · +10%', amount: 'PKR 18,000', receipt: 'AI read', s: 'ok', sNote: 'By Nadia, 19 Nov', link: 'Open draft' },
  { id: 'e8', date: '15 Nov', who: 'Omar Farooq', role: 'Admin', vendor: 'Google Workspace', what: '9 users, November', cat: 'Software', bill: 'Not billable', amount: 'PKR 31,500', receipt: 'Attached', s: 'ok', sNote: 'By Ayesha, 15 Nov' },
  { id: 'e9', date: '12 Nov', who: 'Hamza Ali', role: 'Member', vendor: 'Careem', what: 'Rides to Crescent Clinics, 3 trips', cat: 'Travel', bill: 'Crescent Clinics website', billNote: 'Not charged: fixed price', amount: 'PKR 2,850', receipt: 'AI read', s: 'paid', sNote: 'Paid 20 Nov with salary' },
  { id: 'e10', date: '10 Nov', who: 'Usman Tariq', role: 'Member', vendor: 'Careem', what: 'Ride, no destination given', cat: 'Travel', bill: 'Not billable', amount: 'PKR 1,850', receipt: 'Missing', s: 'no', sNote: 'No receipt: please attach' },
];
const ST: Record<ExpStatus, { label: string; tone: Tone }> = {
  todo: { label: 'To approve', tone: 'warning' }, ok: { label: 'Approved', tone: 'success' }, auto: { label: 'Auto-approved', tone: 'success' },
  paid: { label: 'Reimbursed', tone: 'info' }, no: { label: 'Rejected', tone: 'danger' },
};

function Expenses() {
  const { role, person, can, get, put } = useTeam();
  const toast = useToast();
  const scope = can('expenses');
  const approver = scope === true; // Owner, Admin, Finance
  const own = scope === 'own'; // Member, Manager: own only
  const [tab, setTab] = useState<'all' | ExpStatus>(approver ? 'todo' : 'all');
  const [decided, setDecided] = useState<Record<string, ExpStatus>>({});
  const [added, setAdded] = useState<Exp[]>([]);
  const [newOpen, setNewOpen] = useState(false);
  const [reject, setReject] = useState<Exp | null>(null);

  const photos = get<string>('expense.photos', 'open');
  const all = [...added, ...EXPENSES].map((e) => {
    if (e.id === 'photos' && photos !== 'open') return { ...e, s: (photos === 'approved' ? 'ok' : 'no') as ExpStatus, sNote: photos === 'approved' ? 'Approved just now · on unbilled items' : 'Rejected · reason sent to Hamza' };
    if (decided[e.id]) return { ...e, s: decided[e.id], sNote: decided[e.id] === 'ok' ? `By ${person.first}, just now` : 'Rejected · reason sent' };
    return e;
  });
  const mine = own ? all.filter((e) => e.who === person.name) : all;
  const rows = mine.filter((e) => tab === 'all' || e.s === tab || (tab === 'ok' && e.s === 'auto'));
  const todo = mine.filter((e) => e.s === 'todo');
  const todoSum = todo.reduce((a, e) => a + Number(e.amount.replace(/[^\d]/g, '')), 0);

  const decide = (e: Exp, s: ExpStatus) => {
    if (e.id === 'photos') put('expense.photos', s === 'ok' ? 'approved' : 'rejected');
    else setDecided((d) => ({ ...d, [e.id]: s }));
    toast.success(s === 'ok' ? `Approved · ${e.amount} for ${e.who}${e.bill !== 'Not billable' ? ' · added to unbilled items' : ''}` : `Rejected · ${e.who} sees your reason`);
  };

  const cols: Column<Exp>[] = [{ key: 'date', header: 'Date', kind: 'date' }];
  if (!own) cols.push({ key: 'who', header: 'Submitted by', cell: (e) => <span className="tm-stack"><strong>{e.who}</strong><span className="tm-sub">{e.role}</span></span> });
  cols.push(
    { key: 'vendor', header: 'Vendor and what for', cell: (e) => <span className="tm-stack tm-wide"><strong>{e.vendor}</strong><span className="tm-sub">{e.what}</span></span> },
    { key: 'cat', header: 'Category', kind: 'muted' },
    { key: 'bill', header: 'Billable to', cell: (e) => <span className="tm-stack"><span className={e.bill === 'Not billable' ? 'tm-sub' : ''}>{e.bill}</span>{e.billNote && <span className="tm-sub">{e.billNote}</span>}</span> },
    { key: 'amount', header: 'Amount', kind: 'number', align: 'end' },
    { key: 'receipt', header: 'Receipt', cell: (e) => <span className={e.receipt === 'AI read' ? 'tm-ai' : e.receipt === 'Missing' ? 'tm-danger' : ''}>{e.receipt}</span> },
    { key: 'status', header: 'Status', cell: (e) => <span className="tm-stack"><Badge tone={ST[e.s].tone}>{ST[e.s].label}</Badge><span className="tm-sub">{e.sNote}</span></span> },
  );
  if (approver) {
    cols.push({
      key: 'act', header: 'Action', srHeader: 'Action', cell: (e) => e.s === 'todo' && e.who !== person.name ? (
        <span className="tm-actions"><Button size="sm" variant="primary" onClick={() => decide(e, 'ok')}>Approve</Button><Button size="sm" onClick={() => setReject(e)}>Reject</Button></span>
      ) : e.link ? <a href="#/invoices">{e.link}</a> : null,
    });
  }
  const defs: Array<['all' | ExpStatus, string]> = [['todo', 'To approve'], ['ok', 'Approved'], ['paid', 'Reimbursed'], ['no', 'Rejected'], ['all', 'All']];
  const count = (k: 'all' | ExpStatus) => mine.filter((e) => k === 'all' || e.s === k || (k === 'ok' && e.s === 'auto')).length;

  return (
    <TeamShell active="expenses">
      <div className="tm-page">
        <PageHeader
          title="Expenses"
          description={own ? 'Your expenses · billable ones flow to the project once Finance approves them' : 'Everything the team spent, by status · billable expenses flow to the project’s unbilled items once approved'}
          actions={
            <>
              <div className="tm-filter"><Select aria-label="Month" defaultValue="nov" options={[{ value: 'nov', label: 'November 2026' }, { value: 'dec', label: 'December 2026' }, { value: 'oct', label: 'October 2026 (locked)' }]} /></div>
              {approver && <Button leadingIcon={<Download />} onClick={() => toast.success('Export started.')}>Export</Button>}
              <Button variant="primary" leadingIcon={<Plus />} onClick={() => setNewOpen(true)}>{own ? 'Expense' : 'New expense'}</Button>
            </>
          }
        />
        {approver && (
          <Alert tone="info" title="October 2026 is locked">Prepared by Nadia, approved by Ayesha on 3 Nov. Expenses dated in October or earlier can&apos;t be added, edited or approved. November closes once the {todo.length} below {todo.length === 1 ? 'is' : 'are'} decided.</Alert>
        )}
        {own && <ReadOnlyNote>You see only your own expenses. Finance (or Ayesha) approves what you submit{role === 'manager' ? '; no team totals or other people’s costs.' : '.'}</ReadOnlyNote>}
        <div className="tm-kpis" role="group" aria-label="Summary">
          <KpiTile variant="compact" label={approver ? 'To approve' : 'Waiting for approval'} value={`PKR ${fmt(todoSum)}`} tone="warn" pill={approver ? 'Holds Nov close' : undefined}
            note={`${todo.length} expense${todo.length === 1 ? '' : 's'}${approver ? ' · oldest 6 days' : ''}`} filter selected={tab === 'todo'} onClick={() => setTab(tab === 'todo' ? 'all' : 'todo')} />
          {approver ? (
            <>
              <KpiTile variant="compact" label="November spend" value="PKR 386,240" note="31 expenses · approved" />
              <KpiTile variant="compact" label="Billable, not invoiced" value="PKR 45,800" note="2 on the Al Noor draft invoice" href="#/invoices" />
              <KpiTile variant="compact" label="To reimburse staff" value="PKR 31,650" note="3 people · paid with own money" />
            </>
          ) : (
            <KpiTile variant="compact" label="Reimbursed this month" value={role === 'member' ? 'PKR 2,850' : 'PKR 0'} note={role === 'member' ? 'Paid 20 Nov with salary' : 'Nothing reimbursed yet'} />
          )}
        </div>
        <div className="tm-pills" role="group" aria-label="Expense status">
          {defs.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(tab === k && k !== 'all' ? 'all' : k)}>{label} · {count(k)}</button>
          ))}
        </div>
        <DataTable<Exp>
          label="Expenses"
          rows={rows}
          getRowId={(e) => e.id}
          columns={cols}
          pinFirstColumn
          toolbar={!own ? (
            <TableToolbar>
              <div className="tm-filter"><Select aria-label="Person" defaultValue="all" options={[{ value: 'all', label: 'Everyone' }, ...['Hamza Ali', 'Usman Tariq', 'Sara Javed'].map((v) => ({ value: v, label: v }))]} /></div>
              <div className="tm-filter"><Select aria-label="Project" defaultValue="all" options={[{ value: 'all', label: 'All projects' }, ...['Al Noor patient app', 'Crescent Clinics website', 'Not billable'].map((v) => ({ value: v, label: v }))]} /></div>
              <div className="tm-filter"><Select aria-label="Category" defaultValue="all" options={[{ value: 'all', label: 'All categories' }, ...['Production', 'Equipment rental', 'Travel', 'Software', 'Contractors', 'Office', 'Marketing', 'Other', 'Client gifts (custom)'].map((v) => ({ value: v, label: v }))]} /></div>
            </TableToolbar>
          ) : undefined}
          empty={<div className="tm-empty"><strong>Nothing here</strong><span>Try another status.</span></div>}
          footer={<span className="tm-sub tm-foot">Showing {rows.length} of {count(tab)}{tab === 'all' ? ' in November' : ''}{approver ? ' · Reject asks for a reason, which the submitter sees' : ''}</span>}
        />
        {approver && (
          <Card as="section">
            <CardHeader title="Recurring expenses · 3 monthly schedules" action={<Button size="sm" onClick={() => toast.success('New schedule opens here.')}>New schedule</Button>} />
            <div className="tm-card-body">
              <p className="tm-sub">A draft is created on the schedule day for Finance to confirm. Nothing is approved on its own.</p>
              <ul className="tm-list">
                {[
                  { vendor: 'Office rent, Blue Area', what: 'Paid to Saeed Properties by bank transfer', cat: 'Office', amount: 'PKR 180,000', when: 'Monthly on the 1st', next: 'December draft created 1 Dec', status: 'Draft to confirm', tone: 'warning' as Tone },
                  { vendor: 'Google Workspace', what: '9 users · company card 4410', cat: 'Software', amount: 'PKR 31,500', when: 'Monthly on the 15th', next: 'Next draft 15 Dec', status: 'Active', tone: 'success' as Tone },
                  { vendor: 'Adobe Creative Cloud', what: '3 seats · paid USD 165.00', cat: 'Software', amount: 'USD 165.00', when: 'Monthly on the 8th', next: 'Next draft 8 Dec · PKR at that day’s rate', status: 'Active', tone: 'success' as Tone },
                ].map((r) => (
                  <li key={r.vendor} className="tm-plan">
                    <span className="tm-stack tm-grow"><strong>{r.vendor}</strong><span className="tm-sub">{r.what} · {r.cat}</span></span>
                    <span className="tm-stack"><strong>{r.amount}</strong><span className="tm-sub">{r.when} · {r.next}</span></span>
                    <Badge tone={r.tone}>{r.status}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        )}
      </div>
      <Sheet open={newOpen} onOpenChange={setNewOpen} title="New expense" description="Attach the receipt and AI reads the vendor, date and amount."
        footer={<><Button onClick={() => setNewOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => {
          setAdded((a) => [{ id: `n${a.length}`, date: '1 Dec', who: person.name, role: person.label, vendor: 'Careem', what: 'Ride to Crescent Clinics, F-8', cat: 'Travel', bill: 'Crescent Clinics website', billNote: 'Billable at cost', amount: 'PKR 1,250', receipt: 'AI read', s: approver ? 'auto' : 'todo', sNote: approver ? 'Submitted by you · approved' : 'Own money · reimburse' }, ...a]);
          setNewOpen(false); setTab('all');
          toast.success(approver ? 'Expense saved and approved.' : 'Sent to Finance for approval.');
        }}>Submit</Button></>}>
        <div className="tm-form tm-form--one">
          <div className="tm-proof"><FileText aria-hidden="true" /><span><strong>careem-ride-1dec.jpg</strong> · AI read: Careem · PKR 1,250 · 1 Dec</span></div>
          <Field label="Amount"><MoneyInput currency="PKR" defaultValue={1250} /></Field>
          <Field label="What for"><Input defaultValue="Ride to Crescent Clinics, F-8" /></Field>
          <Field label="Category"><Select aria-label="Category" defaultValue="Travel" options={['Travel', 'Office', 'Software', 'Production', 'Marketing', 'Other'].map((v) => ({ value: v, label: v }))} /></Field>
          <Field label="Billable to"><Select aria-label="Billable to" defaultValue="crescent" options={[{ value: 'crescent', label: 'Crescent Clinics website' }, { value: 'alnoor', label: 'Al Noor patient app' }, { value: 'none', label: 'Not billable' }]} /></Field>
          <Field label="Paid with"><Select aria-label="Paid with" defaultValue="own" options={[{ value: 'own', label: 'Own money · reimburse' }, { value: 'card', label: 'Company card' }]} /></Field>
        </div>
      </Sheet>
      <Dialog open={!!reject} onOpenChange={(o) => !o && setReject(null)} size="sm" title={`Reject ${reject?.vendor ?? ''} expense?`} description={`${reject?.who ?? ''} sees your reason.`}
        footer={<><Button onClick={() => setReject(null)}>Cancel</Button><Button variant="danger" onClick={() => { if (reject) decide(reject, 'no'); setReject(null); }}>Reject</Button></>}>
        <Field label="Reason"><Textarea defaultValue="Please attach the receipt and say which project it was for." /></Field>
      </Dialog>
    </TeamShell>
  );
}

/* ------------------------------------------------------------------ routes */

function InvoicesRoute({ sub }: { sub: string[] }) {
  if (!sub[0]) return <InvoicesList />;
  return <InvoiceDetail num={sub[0]} paying={sub[1] === 'payment'} />;
}

export const MONEY_ROUTES: TeamRoutes = {
  invoices: InvoicesRoute,
  receivables: () => <Receivables />,
  expenses: () => <Expenses />,
};
