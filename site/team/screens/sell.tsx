'use client';
import { useState } from 'react';
import { Check, ChevronDown, Download, FileText, Mail, MessageCircle, MoreHorizontal, Phone, Plus, Upload } from 'lucide-react';
import {
  AIDraftCard, AISuggestion, Alert, Avatar, Badge, BulkBar, Button, Card, CardHeader, Checkbox, ConfirmDialog, DataTable, Dialog,
  Field, Input, KeyValueList, KpiTile, Menu, MenuItem, PageHeader, RadioGroup, SearchInput, SegmentedControl, Select, Sheet, Switch,
  Textarea, useToast, type Tone,
} from '@coconutos/ui';
import type { TeamRoutes } from '../App';
import { ReadOnlyNote, TeamShell } from '../Shell';
import { useTeam } from '../store';

/* ------------------------------------------------------------------ shared */

function Crumbs({ items }: { items: Array<[string, string?]> }) {
  return (
    <nav aria-label="Breadcrumb" className="ts-crumbs">
      {items.map(([label, href], i) => (
        <span key={label}>
          {i > 0 && <span aria-hidden="true"> / </span>}
          {href ? <a href={href}>{label}</a> : <span aria-current="page">{label}</span>}
        </span>
      ))}
    </nav>
  );
}

function ViewTabs<T extends string>({ views, value, onChange, label }: { views: Array<{ key: T; name: string; count?: string }>; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="ts-views" role="group" aria-label={label}>
      {views.map((v) => (
        <button key={v.key} type="button" aria-pressed={value === v.key} onClick={() => onChange(v.key)}>
          {v.name}{v.count && <span className="ts-views__count">{v.count}</span>}
        </button>
      ))}
    </div>
  );
}

function Rows({ children }: { children: React.ReactNode }) {
  return <ul className="ts-rows">{children}</ul>;
}

const OWNERS: Record<string, string> = { AK: 'Ayesha Khan', SJ: 'Sara Javed', BA: 'Bilal Ahmed', '—': 'Unassigned' };

/* ------------------------------------------------------------------ leads */

type Lead = {
  id: string; name: string; company: string; source: string; value: string; score: number; status: string; owner: string;
  resp: string; respTone: 'ok' | 'warn' | 'bad'; created: string; badge?: string; badgeTone?: Tone; followUp: string; fuTone: 'late' | 'today' | 'ok' | 'none';
};
const L = (id: string, name: string, company: string, source: string, value: string, score: number, status: string, owner: string, resp: string, respTone: Lead['respTone'], created: string, badge: string, badgeTone: Tone | '', followUp: string, fuTone: Lead['fuTone']): Lead =>
  ({ id, name, company, source, value, score, status, owner, resp, respTone, created, badge: badge || undefined, badgeTone: (badgeTone || undefined) as Tone | undefined, followUp, fuTone });

const LEADS: Lead[] = [
  L('zaitoon', 'Kamran Sheikh', 'Zaitoon Foods · Karachi · Catering ordering app', 'Meta ad', 'PKR 1,400,000', 82, 'New', 'BA', 'Waiting 25 min', 'warn', 'Today 11:15', 'Existing client', 'success', 'Today 12:00', 'today'),
  L('hussain', 'Faraz Hussain', 'Hussain Logistics · Karachi · Fleet tracking portal', 'Google ad', 'PKR 1,100,000', 77, 'Contacted', 'BA', '1 h 05 min', 'ok', 'Today 08:20', '', '', 'Tomorrow 10:00', 'ok'),
  L('gulfstay', 'Omar Al-Mansoori', 'Gulf Stay Holiday Homes · Dubai · Booking site', 'Website form', 'AED 30,000', 72, 'Contacted', 'BA', '2 h 10 min', 'warn', '30 Nov 16:42', 'Possible duplicate', 'info', 'Overdue · 1 Dec', 'late'),
  L('smile', 'Dr. Farah Naz', 'Smile Studio Dental · Lahore · Clinic website', 'Referral', 'PKR 450,000', 68, 'Contacted', 'SJ', '38 min', 'ok', '30 Nov 12:05', '', '', '3 Dec', 'ok'),
  L('qadir', 'Usama Qadir', 'Qadir Motors · Rawalpindi · Showroom website', 'WhatsApp', 'PKR 800,000', 61, 'Contacted', 'BA', '18 min', 'ok', '29 Nov 19:10', '', '', '4 Dec', 'ok'),
  L('bloom', 'Mehreen Aslam', 'Bloom Bakery · Islamabad · Instagram shop', 'Instagram', 'PKR 300,000', 55, 'New', '—', 'Not replied · 26 h', 'bad', '30 Nov 09:30', 'Unassigned', 'warning', 'Not set', 'late'),
  L('karim', 'Saba Karim', 'Karim & Co. Chartered Accountants · Lahore', 'Referral', 'PKR 350,000', 49, 'Contacted', 'AK', '3 h 20 min', 'warn', '27 Nov 14:00', '', '', '9 Dec', 'ok'),
  L('janjua', 'Waqas Janjua', 'Janjua Builders · Islamabad · Brochure site', 'Website form', 'PKR 280,000', 46, 'Contacted', 'BA', '55 min', 'ok', '26 Nov 10:12', 'Do not contact', 'danger', '—', 'none'),
  L('indus', 'Ahmed Raza', 'Indus Textiles · Faisalabad · ERP dashboard', 'Referral', 'PKR 2,200,000', 74, 'Qualified', 'BA', '25 min', 'ok', '24 Nov 11:40', 'Deal: Qualified', 'neutral', 'On the deal', 'none'),
  L('shifa', 'Dr. Hira Saleem', 'Shifa Physio · Rawalpindi · Clinic booking site', 'Google ad', 'PKR 650,000', 63, 'Qualified', 'SJ', '42 min', 'ok', '29 Nov 15:26', 'Deal: New', 'neutral', 'On the deal', 'none'),
];

const STATUS_TONE: Record<string, Tone> = { New: 'info', Contacted: 'neutral', Qualified: 'success', Disqualified: 'danger' };
const scoreLabel = (s: number): [string, Tone] => (s >= 70 ? ['Hot', 'danger'] : s >= 40 ? ['Warm', 'warning'] : ['Cold', 'neutral']);

/** Lead rows with what the person did in this session (reply sent, converted). */
function useLeads() {
  const { get } = useTeam();
  const z = get<'new' | 'replied' | 'converted'>('lead.zaitoon', 'new');
  return LEADS.map((l) => {
    if (l.id !== 'zaitoon' || z === 'new') return l;
    if (z === 'replied') return { ...l, status: 'Contacted', resp: '25 min', respTone: 'ok' as const };
    return { ...l, status: 'Qualified', resp: '25 min', respTone: 'ok' as const, badge: 'Deal: Qualified', badgeTone: 'neutral' as Tone, followUp: 'On the deal', fuTone: 'none' as const };
  });
}

type LeadView = 'all' | 'mine' | 'uncontacted' | 'hot' | 'source' | 'qualified' | 'spam';

function Leads({ sub }: { sub: string[] }) {
  const { role, go, viewOnly } = useTeam();
  const toast = useToast();
  const rows = useLeads();
  const ro = viewOnly('leads');
  const sales = role === 'sales';
  const manager = role === 'manager';
  const [view, setView] = useState<LeadView>(sales ? 'mine' : 'all');
  const [q, setQ] = useState('');
  const [source, setSource] = useState('all');
  const [owner, setOwner] = useState('all');
  const [status, setStatus] = useState('open');
  const [score, setScore] = useState('any');
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [dupes, setDupes] = useState(true);
  const [spam, setSpam] = useState([
    { name: 'SEO Rank Booster', detail: 'seo-booster-247@mail.ru · website form · 1 Dec 06:12', why: 'Link spam' },
    { name: 'Free followers', detail: '+1 202 555 0199 · WhatsApp · 30 Nov 23:48', why: 'Unknown sender, sent 40 links' },
    { name: 'test test', detail: 'test@test.com · website form · 29 Nov 13:02', why: 'Marked by Bilal' },
  ]);

  const views: Array<{ key: LeadView; name: string; count: string }> = sales
    ? [{ key: 'mine', name: 'Mine', count: '8' }, { key: 'uncontacted', name: 'Uncontacted 24 h', count: '3' }, { key: 'hot', name: 'Hot', count: '9' }]
    : [
        { key: 'all', name: 'All open', count: '42' }, { key: 'mine', name: 'Mine', count: '8' }, { key: 'uncontacted', name: 'Uncontacted 24 h', count: '3' },
        { key: 'hot', name: 'Hot', count: '9' }, { key: 'source', name: 'By source', count: '7' }, { key: 'qualified', name: 'Qualified', count: '14' },
        ...(ro ? [] : [{ key: 'spam' as LeadView, name: 'Spam', count: String(spam.length) }]),
      ];
  const me = sales ? 'BA' : manager ? 'SJ' : 'AK';

  const shown = rows.filter((r) => {
    if (sales && r.owner !== 'BA') return false;
    if (manager && r.owner === 'AK') return false; // her team's leads only
    if (view === 'mine' && r.owner !== me) return false;
    if (view === 'uncontacted' && r.respTone !== 'bad' && r.resp.indexOf('Waiting') !== 0) return false;
    if (view === 'hot' && r.score < 70) return false;
    if (view === 'qualified' && r.status !== 'Qualified') return false;
    if (source !== 'all' && r.source !== source) return false;
    if (owner !== 'all' && r.owner !== owner) return false;
    if (status === 'open' && view !== 'qualified' && !(r.status === 'New' || r.status === 'Contacted')) return false;
    if (status !== 'open' && r.status !== status) return false;
    if (score === '40' && r.score < 40) return false;
    if (score === 'hot' && r.score < 70) return false;
    if (score === 'warm' && (r.score < 40 || r.score >= 70)) return false;
    if (score === 'cold' && r.score >= 40) return false;
    const needle = q.trim().toLowerCase();
    if (needle.length >= 2 && !`${r.name} ${r.company}`.toLowerCase().includes(needle)) return false;
    return true;
  });
  const filtered = source !== 'all' || owner !== 'all' || status !== 'open' || score !== 'any' || q.trim().length >= 2;
  const clear = () => { setSource('all'); setOwner('all'); setStatus('open'); setScore('any'); setQ(''); };
  const open = sub[0];

  return (
    <TeamShell active="leads">
      <div className="ts-page">
        <PageHeader
          title="Leads"
          description={sales ? '8 open · 2 new today · your first reply this month 52 min on average (target 2 h)' : '42 open · 6 new today · first reply this month 1 h 40 min on average (target 2 h)'}
          actions={ro ? undefined : (
            <>
              {!sales && <Button onClick={() => toast.success('Import: upload a CSV or Excel file, map columns, check duplicates.')}>Import leads</Button>}
              <Button variant="primary" leadingIcon={<Plus />} onClick={() => toast.success('Add lead: name, phone or email, source and interest.')}>Add lead</Button>
            </>
          )}
        />
        {ro && <ReadOnlyNote>Read only: you see all leads. No checkboxes, no bulk actions, no Import or Add lead.</ReadOnlyNote>}
        {dupes && !ro && !sales && (
          <Alert
            tone="info"
            title="2 possible duplicates."
            action={<span className="ts-inline-actions"><a href="#/leads/zaitoon">Review duplicates</a><button type="button" className="ts-linkbtn" onClick={() => setDupes(false)}>Dismiss</button></span>}
          >
            Kamran Sheikh (Meta ad, today) matches a contact at Zaitoon Foods, and Omar Al-Mansoori was added twice from the website form.
          </Alert>
        )}

        <ViewTabs label="Saved views" views={views} value={view} onChange={(v) => { setView(v); setSel(new Set()); }} />

        {view === 'spam' ? (
          <Card variant="panel" as="section">
            <CardHeader title={`Spam view · ${spam.length}`} action={<Button size="sm" variant="danger-ghost" onClick={() => { setSpam([]); toast.success('Spam emptied.'); }}>Empty spam</Button>} />
            <p className="ts-muted ts-small">Caught by the spam filter or marked by your team. Not counted in reports. Deleted for good after 30 days.</p>
            <Rows>
              {spam.map((s) => (
                <li key={s.name} className="ts-row">
                  <div className="ts-cellstack"><strong>{s.name}</strong><span className="ts-muted ts-small">{s.detail}</span><span><Badge size="dense">{s.why}</Badge></span></div>
                  <Button size="sm" onClick={() => { setSpam(spam.filter((x) => x !== s)); toast.success(`${s.name} moved back to leads.`); }}>Not spam</Button>
                </li>
              ))}
              {!spam.length && <li className="ts-muted">Spam is empty.</li>}
            </Rows>
          </Card>
        ) : (
          <DataTable<Lead>
            label="Leads"
            rows={shown}
            getRowId={(r) => r.id}
            selectable={!ro}
            selected={sel}
            onSelectedChange={setSel}
            rowLabel={(r) => `Select ${r.name}`}
            pinFirstColumn
            onRowClick={(r) => go(`/leads/${r.id}`)}
            toolbar={
              <div className="ts-toolbar">
                <div className="ts-toolbar__search"><SearchInput aria-label="Search leads" placeholder="Name, company, phone or email" value={q} onValueChange={setQ} size="sm" /></div>
                <Select aria-label="Source" value={source} onValueChange={setSource} options={[
                  { value: 'all', label: 'All sources' }, { value: 'Meta ad', label: 'Meta ads' }, { value: 'Google ad', label: 'Google ads' }, { value: 'Website form', label: 'Website form' },
                  { value: 'WhatsApp', label: 'WhatsApp' }, { value: 'Instagram', label: 'Instagram' }, { value: 'Referral', label: 'Referral' }, { value: 'Import', label: 'Import' },
                ]} />
                {!sales && (
                  <Select aria-label="Owner" value={owner} onValueChange={setOwner} options={[
                    { value: 'all', label: 'Everyone' }, { value: '—', label: 'Unassigned' }, { value: 'AK', label: 'Ayesha Khan' }, { value: 'SJ', label: 'Sara Javed' }, { value: 'BA', label: 'Bilal Ahmed' },
                  ]} />
                )}
                <Select aria-label="Status" value={status} onValueChange={setStatus} options={[
                  { value: 'open', label: 'Open (New, Contacted)' }, { value: 'New', label: 'New' }, { value: 'Contacted', label: 'Contacted' },
                  { value: 'Qualified', label: 'Qualified (converted to a deal)' }, { value: 'Disqualified', label: 'Disqualified' },
                ]} />
                <Select aria-label="Score" value={score} onValueChange={setScore} options={[
                  { value: 'any', label: 'Any score' }, { value: '40', label: '40 and above' }, { value: 'hot', label: 'Hot (70+)' }, { value: 'warm', label: 'Warm (40 to 69)' }, { value: 'cold', label: 'Cold (under 40)' },
                ]} />
                {filtered && <Button size="sm" variant="ghost" onClick={clear}>Clear filters</Button>}
              </div>
            }
            bulkBar={!ro && (
              <BulkBar
                count={sel.size}
                onClear={() => setSel(new Set())}
                actions={
                  <>
                    {!sales && (
                      <Menu trigger={<Button size="sm">Assign to <ChevronDown aria-hidden="true" /></Button>} label="Assign to">
                        {['Bilal Ahmed', 'Sara Javed', 'Ayesha Khan', 'Round robin (Sales team)'].map((n) => (
                          <MenuItem key={n} onSelect={() => { toast.success(`${sel.size} leads assigned to ${n}.`); setSel(new Set()); }}>{n}</MenuItem>
                        ))}
                      </Menu>
                    )}
                    <Button size="sm" onClick={() => toast.success('Change status for the selected leads.')}>Change status</Button>
                    <Button size="sm" onClick={() => toast.success('Add a tag to the selected leads.')}>Add tag</Button>
                    <Button size="sm" onClick={() => toast.success('Pick an approved WhatsApp template to send.')}>Send WhatsApp template</Button>
                    <Button size="sm" onClick={() => toast.success(`Exported ${sel.size} leads to CSV.`)}>Export CSV</Button>
                    {!sales && (
                      <Menu trigger={<Button size="sm" aria-label="More actions: mark as spam, delete">More <ChevronDown aria-hidden="true" /></Button>}>
                        <MenuItem onSelect={() => toast.success('Marked as spam.')}>Mark as spam</MenuItem>
                        <MenuItem tone="danger" onSelect={() => toast.success('Deleted. Undo for 10 s.')}>Delete</MenuItem>
                      </Menu>
                    )}
                  </>
                }
              />
            )}
            footer={<div className="ts-tfoot">Showing 1–{shown.length} of {sales ? 8 : 31} matching leads{score === 'any' ? '' : ' · some hidden by the score filter'}</div>}
            columns={[
              { key: 'name', header: 'Lead', width: 300, cell: (r) => (
                <div className="ts-cellstack">
                  <span className="ts-nowrap"><a href={`#/leads/${r.id}`} onClick={(e) => e.stopPropagation()} className="ts-strong">{r.name}</a>{r.badge && <> <Badge size="dense" tone={r.badgeTone}>{r.badge}</Badge></>}</span>
                  <span className="ts-muted ts-small">{r.company}</span>
                </div>
              ) },
              { key: 'source', header: 'Source' },
              { key: 'value', header: 'Interest value', kind: 'number', align: 'end' },
              { key: 'score', header: 'Score', cell: (r) => { const [lab, t] = scoreLabel(r.score); return <span className="ts-nowrap"><strong className="cos-num">{r.score}</strong> <Badge size="dense" tone={t}>{lab}</Badge></span>; } },
              { key: 'status', header: 'Status', cell: (r) => <Badge size="dense" tone={STATUS_TONE[r.status]}>{r.status}</Badge> },
              { key: 'owner', header: 'Owner', cell: (r) => r.owner === '—' ? <Badge size="dense" tone="warning">—</Badge> : <Avatar name={OWNERS[r.owner]} size={28} tone="green" aria-label={OWNERS[r.owner]} /> },
              { key: 'resp', header: 'First response', cell: (r) => <span className={`ts-tone-${r.respTone}`}>{r.resp}</span> },
              { key: 'created', header: 'Created ↓', kind: 'muted' },
              { key: 'followUp', header: 'Next follow-up', cell: (r) => <span className={`ts-fu-${r.fuTone}`}>{r.followUp}</span> },
            ]}
          />
        )}
      </div>
      {open && <LeadDrawer id={open} onClose={() => go('/leads')} />}
    </TeamShell>
  );
}

const KAMRAN_DRAFT = "Assalam o Alaikum Kamran sahib, thank you for asking about a catering ordering app. Since we already know Zaitoon's brand from the packaging work, we can move quickly. Could we do a 20-minute call tomorrow at 11:00 or 15:00 to go through your menu and order flow?";

function LeadDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const { role, viewOnly, get, put } = useTeam();
  const toast = useToast();
  const lead = useLeads().find((l) => l.id === id);
  const ro = viewOnly('leads');
  const owner = role === 'owner' || role === 'admin';
  const [convert, setConvert] = useState(false);
  const [draftState, setDraftState] = useState<'ready' | 'edited'>('ready');
  const [draft, setDraft] = useState(KAMRAN_DRAFT);
  const [draftGone, setDraftGone] = useState(false);
  const [dqOpen, setDqOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [merged, setMerged] = useState<'ask' | 'merged' | 'no'>('ask');
  const [assignee, setAssignee] = useState('BA');
  const state = get<'new' | 'replied' | 'converted'>('lead.zaitoon', 'new');
  if (!lead) return null;
  const z = id === 'zaitoon';
  const converted = z && state === 'converted';
  const locked = converted || lead.status === 'Qualified';
  const dnc = lead.badge === 'Do not contact';
  const [lab, labTone] = scoreLabel(lead.score);
  const company = lead.company.split(' · ')[0];

  return (
    <Sheet
      open
      onOpenChange={(o) => !o && onClose()}
      width={600}
      title={lead.name}
      description={z ? 'CEO, Zaitoon Foods · Karachi · Catering ordering app' : lead.company}
      footer={ro || locked ? undefined : (
        <div className="ts-sheetfoot">
          <Button variant="danger-ghost" onClick={() => setDqOpen(true)}>Disqualify</Button>
          <Button variant="primary" onClick={() => (z ? setConvert(true) : toast.success(`Convert ${lead.name}: account, contact, deal, then confirm.`))}>Qualify and convert</Button>
        </div>
      )}
    >
      <div className="ts-drawer">
        <div className="ts-badges">
          <Badge tone={STATUS_TONE[lead.status]}>{lead.status}</Badge>
          <Badge tone={labTone}>{lab} · score {lead.score}</Badge>
          {z && <Badge tone="success">Existing client</Badge>}
          {z && state === 'new' && <Badge tone="warning">Reply due in 1 h 35 min</Badge>}
          {z && state === 'replied' && <Badge tone="success">Replied on WhatsApp</Badge>}
          {dnc && <Badge tone="danger">Do not contact · asked 28 Nov</Badge>}
        </div>

        {locked && (
          <Alert tone="success" title={`Qualified · converted ${converted ? 'just now' : '24 Nov'} by Bilal`} action={<a href="#/deals">{converted ? 'Open deal: Catering ordering app, PKR 1,400,000' : `Open deal: ${lead.company.split(' · ').slice(-1)[0]}, ${lead.value}`}</a>}>
            Fields are locked. Work continues on the deal.
          </Alert>
        )}
        {dnc && <Alert tone="danger" title="Do not contact">Message buttons and automations are off. Only the Owner or Admin can lift it, with a note.</Alert>}

        {!ro && (
          <div className="ts-actions-row">
            <Button size="sm" leadingIcon={<MessageCircle />} disabled={dnc} onClick={() => toast.success(`WhatsApp chat with ${lead.name} opens here.`)}>WhatsApp</Button>
            <Button size="sm" leadingIcon={<Phone />} onClick={() => toast.success('Calling from your phone. Log the call after.')}>Call</Button>
            <Button size="sm" leadingIcon={<Mail />} disabled={dnc} onClick={() => toast.success('Email composer opens here.')}>Email</Button>
            <Button size="sm" onClick={() => toast.success('Log a call, meeting or note.')}>Log activity</Button>
            <Button size="sm" onClick={() => toast.success('Task created for today.')}>Create task</Button>
            <Button size="sm" onClick={() => toast.success('Your booking link was added to the message box.')}>Book meeting</Button>
          </div>
        )}

        {z && !ro && !locked && merged === 'ask' && (
          <Alert tone="warning" title="Possible duplicate." action={<span className="ts-inline-actions"><button type="button" className="ts-linkbtn" onClick={() => { setMerged('merged'); toast.success("Merged. This enquiry is now in Kamran Sheikh's history."); }}>Merge with contact</button><button type="button" className="ts-linkbtn" onClick={() => setMerged('no')}>Not the same person</button></span>}>
            Kamran Sheikh is already a contact at Zaitoon Foods with the same phone (+92 321 820 4417). Merging keeps one person and adds this enquiry to his history.
          </Alert>
        )}

        {z && (
          <AISuggestion eyebrow="AI summary and score · 82 / 100">
            <p style={{ margin: 0 }}>
              Kamran wants an app for corporate catering orders: customers pick a menu, set head count and delivery time, and pay online. Budget PKR 1.4M, launch
              before Ramadan (Feb 2027). You already delivered his Packaging design (PKR 540,000, won 21 Nov). Check if this overlaps the current{' '}
              <a href="#/projects">Zaitoon Foods ordering app</a>, which is Off track after a scope change.
            </p>
            <ul className="ts-score">
              {[
                ['+25', 'Budget given in the form and above PKR 1M'], ['+20', 'Existing client who paid the packaging deposit on time'],
                ['+15', 'Decision maker: CEO filled the form himself'], ['+12', 'Clear deadline: before Ramadan, Feb 2027'],
                ['+10', 'Detailed message (menu size, 3 branches, online payment)'], ['−5', 'Open ticket T-0318 and an off-track project with the same client'],
              ].map(([p, t]) => <li key={t}><strong className={p.startsWith('−') ? 'ts-tone-bad' : 'ts-tone-good'}>{p}</strong> {t}</li>)}
            </ul>
            <p className="ts-small ts-muted" style={{ margin: 0 }}>Scored 11:16 from the form, the account and past deals. <button type="button" className="ts-linkbtn" onClick={() => toast.success("Thanks. Tell us what feels wrong and we'll re-score.")}>Score feels wrong?</button></p>
          </AISuggestion>
        )}

        {z && !ro && !locked && !draftGone && state === 'new' && (
          <section aria-label="AI reply draft">
            <h3 className="ts-h3">AI reply draft · WhatsApp · check before sending</h3>
            <AIDraftCard
              state={draftState}
              draft={draft}
              onDraftChange={setDraft}
              editLabel="Message to Kamran Sheikh"
              primaryLabel="Send on WhatsApp"
              onPrimary={() => { put('lead.zaitoon', 'replied'); toast.success('Sent on WhatsApp to Kamran Sheikh. First reply in 25 min.'); }}
              onEdit={() => setDraftState('edited')}
              onUndoEdits={() => { setDraft(KAMRAN_DRAFT); setDraftState('ready'); }}
              onDismiss={() => setDraftGone(true)}
              refinements={['In Urdu', 'Shorter', 'More formal']}
              onRefine={(r) => toast.success(`Draft rewritten: ${r.toLowerCase()}.`)}
            />
          </section>
        )}

        <section>
          <h3 className="ts-h3">Contact and source</h3>
          <KeyValueList items={(z ? [
            ['Mobile, WhatsApp', '+92 321 820 4417'], ['Email', 'kamran@zaitoonfoods.pk'], ['Company', 'Zaitoon Foods (existing account)'], ['City', 'Karachi'],
            ['Source', 'Meta ad · "Catering app, Karachi, Nov" · form "Get a quote"'], ['Received', '1 Dec 2026, 11:15'], ['Interest', 'Catering ordering app · PKR 1,400,000'],
            ['Preferred channel', 'WhatsApp · English and Urdu'], ['Consent', 'WhatsApp yes (ticked on the form) · email marketing no'],
          ] : [['Company', company], ['Source', lead.source], ['Received', lead.created], ['Interest', lead.value], ['First response', lead.resp]]).map(([label, value]) => ({ label, value }))} />
          <div className="ts-assign">
            {owner && !locked ? (
              <>
                <Field label="Owner">
                  <Select value={assignee} onValueChange={setAssignee} options={[
                    { value: 'BA', label: 'Bilal Ahmed (Sales) · auto-assigned' }, { value: 'SJ', label: 'Sara Javed (Manager)' }, { value: 'AK', label: 'Ayesha Khan (Owner)' },
                  ]} />
                </Field>
                <Button onClick={() => toast.success(`${OWNERS[assignee].split(' ')[0]} is told on WhatsApp and in the app.`)}>Assign</Button>
              </>
            ) : (
              <p className="ts-small" style={{ margin: 0 }}>Owner: {lead.owner === '—' ? 'Unassigned' : OWNERS[lead.owner]}</p>
            )}
          </div>
          {owner && !locked && <p className="ts-small ts-muted">{OWNERS[assignee].split(' ')[0]} is told on WhatsApp and in the app. The 2-hour reply clock keeps running.</p>}
        </section>

        <section>
          <h3 className="ts-h3">Timeline</h3>
          <ol className="ts-timeline">
            {(z ? [
              ...(converted ? [['Now', 'Converted to the deal "Catering ordering app"']] : []),
              ...(state !== 'new' ? [['Now', 'Reply sent on WhatsApp (AI draft, checked by a person)']] : []),
              ['11:22', 'Kamran read the WhatsApp acknowledgement'], ['11:16', 'AI scored the lead 82 (Hot)'],
              ['11:16', 'Automatic WhatsApp sent: "Thank you, we will reply within 2 hours" (template lead_thanks)'],
              ['11:15', 'Auto-assigned to Bilal Ahmed by Sales routing (round robin)'], ['11:15', 'Lead created from Meta lead form'],
              ['21 Nov', 'Earlier: Packaging design won, PKR 540,000 (owner Bilal)'],
            ] : [[lead.created, `Lead created from ${lead.source}`]]).map(([w, t], i) => <li key={i}><span className="ts-muted">{w}</span><span>{t}</span></li>)}
          </ol>
        </section>

        {dqOpen && !ro && (
          <section className="ts-dq" aria-label="Disqualify this lead">
            <div className="ts-row"><h3 className="ts-h3">Disqualify this lead</h3><Button size="sm" variant="ghost" onClick={() => setDqOpen(false)}>Hide</Button></div>
            <Field label="Reason" required>
              <Select value={reason} onValueChange={setReason} placeholder="Choose a reason" options={['No budget', 'Not a fit', 'No response', 'Competitor chosen', 'Duplicate', 'Spam', 'Other (with text)'].map((v) => ({ value: v, label: v }))} />
            </Field>
            {reason.startsWith('Other') && <Field label="Other reason" required hint='Required when "Other" is chosen'><Input defaultValue="Wants to wait until after the March budget review" /></Field>}
            <Field label="Remind me to re-contact on" optional hint={`Creates a task for Bilal on that date: "Re-contact ${lead.name} (${company})".`}><Input defaultValue="2 Mar 2027" /></Field>
            <Field label="Note" optional><Textarea rows={2} /></Field>
            <Checkbox label="Mark as do not contact (stops all messages and automations)" />
            <div><Button variant="danger" disabled={!reason} onClick={() => { toast.success(`${lead.name} disqualified: ${reason}.`); onClose(); }}>Disqualify</Button></div>
          </section>
        )}
        {ro && <ReadOnlyNote>Read only: summary, details and timeline. No draft, no actions.</ReadOnlyNote>}
        {!ro && role === 'sales' && <ReadOnlyNote>You can message, qualify, convert and disqualify your own leads. The owner field is read-only.</ReadOnlyNote>}
      </div>
      {convert && <ConvertLead onClose={() => setConvert(false)} />}
    </Sheet>
  );
}

/** Design: ConvertLeadDialog — 4 steps, nothing is saved until the last one. */
function ConvertLead({ onClose }: { onClose: () => void }) {
  const { put, go } = useTeam();
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [acct, setAcct] = useState('link');
  const [ct, setCt] = useState('existing');
  const [checks, setChecks] = useState([true, true, true, true, false]);
  const [sendDraft, setSendDraft] = useState(true);
  const ticked = checks.filter(Boolean).length;
  const ok = ticked >= 3;
  const stage = ok ? 'Qualified (25%)' : 'New (10%)';
  const names = ['Account', 'Contact', 'Deal', 'Qualify & confirm'];
  const sums = [acct === 'link' ? 'Zaitoon Foods' : acct === 'person' ? 'Individual' : 'New account', ct === 'existing' ? 'Kamran Sheikh' : 'New contact', 'PKR 1.4M', 'Review and convert'];
  const defs = [
    ['Budget known', 'AI: PKR 1,400,000 stated in the form'], ['Talking to the decision maker', 'AI: Kamran is CEO and signed the packaging quote'],
    ['Need is clear', 'AI: catering ordering app with online payment, 3 branches'], ['Timeline known', 'AI: launch before Ramadan, Feb 2027'],
    ['Spoke with them (call or meeting)', 'Not yet: no call or meeting logged on this lead'],
  ];
  const finish = () => {
    put('lead.zaitoon', 'converted');
    put('deal.stage.za', ok ? 'Qualified' : 'New');
    toast.success(`Converted. "Catering ordering app" is in ${ok ? 'Qualified' : 'New'}${sendDraft ? ' and the reply was sent on WhatsApp' : ''}.`);
    onClose();
    go('/deals');
  };
  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      size="xl"
      showClose
      title="Convert Kamran Sheikh"
      description="Lead from a Meta ad · 2 Dec, 09:14 · nothing is saved until the last step"
      footerAlign="between"
      footer={
        <>
          <span className="ts-small ts-muted">Step {step} of 4 · Enter to continue</span>
          <span className="ts-inline-actions">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            {step > 1 && <Button onClick={() => setStep(step - 1)}>Back</Button>}
            {step < 4
              ? <Button variant="primary" onClick={() => setStep(step + 1)}>{['Continue to contact', 'Continue to deal', 'Continue to review'][step - 1]}</Button>
              : <Button variant="primary" onClick={finish}>Convert and open deal</Button>}
          </span>
        </>
      }
    >
      <ol className="ts-steps" aria-label="Steps">
        {names.map((n, i) => (
          <li key={n} aria-current={step === i + 1 ? 'step' : undefined} className={i + 1 < step ? 'is-done' : i + 1 === step ? 'is-now' : ''}>
            <button type="button" disabled={i + 1 >= step} onClick={() => setStep(i + 1)}>
              <span className="ts-steps__n">{i + 1 < step ? <Check aria-hidden="true" /> : i + 1}</span>
              <span className="ts-cellstack"><strong>{n}</strong><small className="ts-muted">{i + 1 < step ? sums[i] : i + 1 === step ? 'Now' : 'Next'}</small></span>
            </button>
          </li>
        ))}
      </ol>
      <div className="ts-convert">
        {step === 1 && (
          <>
            <h3 className="ts-h3">Which company is this for?</h3>
            <Alert tone="success" title="Matching account found.">Zaitoon Foods uses the same email domain (zaitoonfoods.pk) and phone area. We picked it for you.</Alert>
            <RadioGroup aria-label="Account" value={acct} onValueChange={setAcct} options={[
              { value: 'link', label: <>Link to Zaitoon Foods <Badge size="dense" tone="success">Best match</Badge></>, description: 'Karachi · client since Oct 2026 · health 48 · owner Bilal Ahmed · 1 open ticket' },
              { value: 'new', label: 'Create a new account', description: 'Uses the company name from the form: "Zaitoon Foods"' },
              { value: 'person', label: 'This is a person, not a company', description: 'For individuals without a company. No account is created.' },
            ]} />
            {acct === 'new' && <><Field label="Account name"><Input defaultValue="Zaitoon Foods" /></Field><p className="ts-small ts-tone-warn">There will be two accounts called Zaitoon Foods. You can merge them later from Clients.</p></>}
            {acct === 'person' && <Alert tone="info" title="Individual client: Kamran Sheikh">No company account is created. The client record uses the person&apos;s name, and invoices are addressed to him. You can add a company later from the client page.</Alert>}
          </>
        )}
        {step === 2 && (
          <>
            <h3 className="ts-h3">Who is the person?</h3>
            <Alert tone="warning" title="Email already used.">kamran@zaitoonfoods.pk belongs to the existing contact Kamran Sheikh (CEO, Zaitoon Foods). Use that contact so his history stays in one place.</Alert>
            <RadioGroup aria-label="Contact" value={ct} onValueChange={setCt} options={[
              { value: 'existing', label: 'Use the existing contact', description: 'Kamran Sheikh · CEO · +92 321 820 4417 · 3 past conversations' },
              { value: 'new', label: 'Create a new contact', description: 'Needs a different email address' },
            ]} />
            {ct === 'new' && (
              <div className="ts-grid2">
                <Field label="Full name"><Input defaultValue="Kamran Sheikh" /></Field>
                <Field label="Job title"><Input defaultValue="CEO" /></Field>
                <Field label="Email" error="Needed: kamran@zaitoonfoods.pk is taken"><Input type="email" placeholder="A different email" /></Field>
                <Field label="Phone"><Input prefix="+92" defaultValue="321 820 4417" /></Field>
                <Field label="Preferred language"><Select defaultValue="English" options={['English', 'Urdu', 'Roman Urdu', 'Arabic'].map((v) => ({ value: v, label: v }))} /></Field>
                <Field label="Preferred channel"><Select defaultValue="WhatsApp" options={['WhatsApp', 'Email', 'Phone call'].map((v) => ({ value: v, label: v }))} /></Field>
                <Checkbox label="Same as phone (+92 321 820 4417)" defaultChecked />
              </div>
            )}
          </>
        )}
        {step === 3 && (
          <>
            <h3 className="ts-h3">The new deal</h3>
            <p className="ts-muted ts-small">Filled from the lead form. Change anything that isn&apos;t right.</p>
            <div className="ts-grid2">
              <Field label="Deal name"><Input defaultValue="Catering ordering app" /></Field>
              <Field label="Pipeline"><Select defaultValue="Agency services" options={['Agency services', 'Retainers'].map((v) => ({ value: v, label: v }))} /></Field>
              <Field label="Stage" hint="Set by the qualify step"><Select value={stage} disabled options={['New (10%)', 'Qualified (25%)', 'Proposal sent (50%)', 'Negotiation (75%)'].map((v) => ({ value: v, label: v }))} /></Field>
              <Field label="Owner"><Select defaultValue="Bilal Ahmed" options={['Bilal Ahmed', 'Sara Javed', 'Ayesha Khan'].map((v) => ({ value: v, label: v }))} /></Field>
              <Field label="Value"><Input prefix="PKR" defaultValue="1,400,000" /></Field>
              <Field label="Expected close"><Input defaultValue="15 Jan 2027" /></Field>
              <Field label="Source"><Input defaultValue="Meta ad · Catering app, Karachi, Nov" /></Field>
              <Field label="Services of interest · from the catalog" hint="Suggested from the lead's message. Used to pre-fill the quote's line items.">
                <div className="ts-tags"><Badge>Mobile app</Badge><Badge>Online payments setup</Badge></div>
              </Field>
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <h3 className="ts-h3">Is it qualified?</h3>
            <p className="ts-muted ts-small">AI ticked 4 from the form and the account. Untick anything that isn&apos;t true.</p>
            <div className="ts-checks">
              {defs.map(([name, why], i) => (
                <Checkbox key={name} checked={checks[i]} onCheckedChange={(v) => { const c = checks.slice(); c[i] = !!v; setChecks(c); }} label={name}
                  description={checks[i] || i === 4 ? why : 'You unticked this'} />
              ))}
            </div>
            <p className={ok ? 'ts-tone-good ts-small' : 'ts-tone-warn ts-small'}>
              {ticked} of 5 ticked. {ok ? 'Enough for Qualified (needs 3). Proposal sent will also need "Spoke with them".' : 'Qualified needs at least 3, so the deal will start at New (10%).'}
            </p>
            <h3 className="ts-h3">What happens when you convert</h3>
            <KeyValueList items={[
              { label: 'Account', value: acct === 'link' ? 'Zaitoon Foods · existing, owner Bilal Ahmed' : acct === 'person' ? 'Kamran Sheikh (individual) · no company account' : 'Zaitoon Foods (new) · a second account with this name' },
              { label: 'Contact', value: ct === 'new' ? 'Kamran Sheikh (new) · new contact' : 'Kamran Sheikh · CEO, existing' },
              { label: 'Services', value: 'Mobile app, Online payments setup · from the catalog' },
              { label: 'Deal', value: `Catering ordering app · PKR 1,400,000 · ${stage} · Bilal Ahmed · close 15 Jan 2027` },
              { label: 'Lead', value: 'Moved to Qualified · linked to the deal, kept as read-only history' },
            ]} />
            <Checkbox checked={sendDraft} onCheckedChange={(v) => setSendDraft(!!v)} label="Send the AI reply draft after converting" />
          </>
        )}
      </div>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ deals */

type Deal = { id: string; title: string; client: string; value: string; owner: string; close: string; next: string; t: 'warn' | 'info' | 'plain'; age: string; quiet?: boolean; stage: string };
const STAGES = ['New', 'Qualified', 'Proposal sent', 'Negotiation'] as const;
const STAGE_META: Record<string, { color: string; total: string; prob: string; weighted: string; count: number; more: string; fx?: boolean }> = {
  New: { color: 'var(--cos-color-chart3)', total: 'PKR 3.1M', prob: '10%', weighted: '0.3M', count: 5, more: 'Show 3 more · PKR 1.0M' },
  Qualified: { color: 'var(--cos-color-chart2)', total: '≈ PKR 4.8M', prob: '25%', weighted: '1.2M', count: 4, more: 'Show 1 more · PKR 1.7M', fx: true },
  'Proposal sent': { color: 'var(--cos-color-text-secondary)', total: 'PKR 7.9M', prob: '50%', weighted: '4.0M', count: 5, more: 'Show 2 more · PKR 4.3M' },
  Negotiation: { color: 'var(--cos-color-chart1)', total: 'PKR 5.8M', prob: '75%', weighted: '4.4M', count: 4, more: 'Show 2 more · PKR 1.6M' },
};
const D = (id: string, stage: string, title: string, client: string, value: string, owner: string, close: string, next: string, t: Deal['t'], age: string, quiet?: boolean): Deal =>
  ({ id, stage, title, client, value, owner, close, next, t, age, quiet });
const DEALS: Deal[] = [
  D('za', 'New', 'Catering ordering app', 'Zaitoon Foods', 'PKR 1,400,000', 'BA', '31 Jan', 'Reply due in 2 h', 'warn', '12 min'),
  D('sp', 'New', 'Clinic booking site', 'Shifa Physio', 'PKR 650,000', 'SJ', '15 Feb', 'Intro call Fri 11:00', 'info', '2 d'),
  D('it', 'Qualified', 'ERP dashboard', 'Indus Textiles', 'PKR 2,200,000', 'BA', '28 Feb', 'Meeting Thu 15:00', 'info', '4 d'),
  D('dr', 'Qualified', 'Brand refresh', 'Desert Rose Interiors', 'AED 42,000', 'BA', '20 Jan', 'Discount needs approval', 'warn', '6 d'),
  D('ss', 'Qualified', 'Clinic website', 'Smile Studio Dental', 'PKR 450,000', 'SJ', '10 Feb', 'Send proposal by Mon', 'plain', '1 d'),
  D('mp', 'Proposal sent', 'Website redesign', 'Margalla Properties', 'PKR 1,850,000', 'AK', '20 Dec', 'Q-0087 viewed 3 times', 'info', '5 d'),
  D('cc', 'Proposal sent', 'Annual SEO retainer', 'Crescent Clinics', 'PKR 960,000', 'SJ', '31 Dec', 'Quiet 9 days · draft ready', 'warn', '9 d', true),
  D('qm', 'Proposal sent', 'Showroom website', 'Qadir Motors', 'PKR 800,000', 'BA', '15 Jan', 'Quote sent yesterday', 'plain', '1 d'),
  D('an', 'Negotiation', 'Mobile app phase 2', 'Al Noor Dental', 'PKR 3,100,000', 'AK', '18 Dec', 'Contract C-0031 drafted', 'info', '3 d'),
  D('hl', 'Negotiation', 'Fleet tracking portal', 'Hussain Logistics', 'PKR 1,100,000', 'BA', '22 Dec', 'Wants 10% off · quiet 8 days', 'warn', '8 d', true),
];
/** Deals that miss the decision-maker and close date Negotiation needs. */
const MISSING_FOR_NEGOTIATION = new Set(['za', 'sp', 'ss', 'it']);
const initials = (s: string) => s.split(' ').filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join('');

function useDeals() {
  const { get } = useTeam();
  const z = get<string>('lead.zaitoon', 'new');
  return DEALS.map((d) => {
    let stage = get<string>(`deal.stage.${d.id}`, d.stage);
    let next = d.next;
    if (d.id === 'za' && z === 'converted') next = 'Converted from lead · just now';
    else if (d.id === 'za' && z === 'replied') next = 'Replied · call to book';
    if (d.id === 'dr') {
      const disc = get<string>('discount', 'pending');
      next = disc === 'approved' ? 'Discount approved · send Q-0091' : disc === 'rejected' ? 'Discount rejected · 15% max' : disc === 'withdrawn' ? 'Discount request withdrawn' : next;
    }
    if (d.id === 'mp' && stage === 'Proposal sent') stage = get<string>('deal.stage.mp', 'Proposal sent');
    return { ...d, stage, next };
  });
}

function Deals({ sub }: { sub: string[] }) {
  if (sub[0]) return <DealPage id={sub[0]} />;
  return <DealsBoard />;
}

function DealsBoard() {
  const { role, viewOnly, put } = useTeam();
  const toast = useToast();
  const ro = viewOnly('deals');
  const sales = role === 'sales';
  const all = useDeals();
  const [q, setQ] = useState('');
  const [quiet, setQuiet] = useState(false);
  const [mine, setMine] = useState(false);
  const [pipeline, setPipeline] = useState('Agency services');
  const [view, setView] = useState('board');
  const [held, setHeld] = useState<Deal | null>(null);
  const [contact, setContact] = useState('');
  const me = sales ? 'BA' : role === 'manager' ? 'SJ' : 'AK';
  const deals = all.filter((d) => (sales ? d.owner === 'BA' : true));
  const open = deals.filter((d) => STAGES.includes(d.stage as (typeof STAGES)[number]));
  const won = deals.filter((d) => d.stage === 'Won');
  const quietCount = open.filter((d) => d.quiet).length;
  const mineCount = open.filter((d) => d.owner === me).length;
  const needle = q.trim().toLowerCase();

  const move = (d: Deal, to: string) => {
    if (to === 'Negotiation' && MISSING_FOR_NEGOTIATION.has(d.id)) { setHeld(d); return; }
    put(`deal.stage.${d.id}`, to);
    toast.success(`${d.title} moved to ${to}.`, { action: { label: 'Undo', onClick: () => put(`deal.stage.${d.id}`, d.stage) } });
  };

  return (
    <TeamShell active="deals">
      <div className="ts-page">
        <PageHeader
          title="Deals"
          actions={
            <>
              <div className="ts-pipeline"><Select aria-label="Pipeline" value={pipeline} onValueChange={setPipeline} options={[{ value: 'Agency services', label: 'Agency services' }, { value: 'Retainers', label: 'Retainers' }]} /></div>
              <SegmentedControl aria-label="View" value={view} onValueChange={(v) => { setView(v); if (v !== 'board') toast.success(`${v === 'list' ? 'List' : 'Forecast'} view comes in the second pass.`); }}
                options={[{ value: 'board', label: 'Board' }, { value: 'list', label: 'List' }, { value: 'forecast', label: 'Forecast' }]} />
              {!ro && <Button variant="primary" leadingIcon={<Plus />} onClick={() => toast.success('New deal: client, value, stage and owner.')}>New deal</Button>}
            </>
          }
        />
        {ro && <ReadOnlyNote>{role === 'finance' ? 'View only: no Edit, Move, Send or Mark won for Finance.' : 'Read only. No Edit, Move, Send or Mark won buttons for your role.'}</ReadOnlyNote>}
        {sales && <ReadOnlyNote>Your deals only.</ReadOnlyNote>}

        <div className="ts-kpis5" aria-label="Pipeline summary">
          {[['Open value', '≈ PKR 21.6M', '18 deals'], ['Weighted', '≈ PKR 9.8M', 'by stage odds'], ['Won this month', 'PKR 4.2M', '▲ 18% vs Nov'], ['Win rate · 90 days', '34%', '12 of 35'], ['Average cycle', '23 days', '▼ 4 days']]
            .map(([label, value, note]) => <KpiTile key={label} variant="compact" size="sm" label={label} value={value} note={note} />)}
        </div>

        <div className="ts-toolbar">
          <div className="ts-toolbar__search"><SearchInput aria-label="Search deals or clients" placeholder="Search deals or clients" value={q} onValueChange={setQ} size="sm" /></div>
          {['Owner: everyone', 'Team: all', 'Value: any', 'Expected close: Dec 2026', 'Service: any', 'Source: any', 'Tag: any'].filter((c) => !(sales && c.startsWith('Owner'))).map((c) => (
            <button key={c} type="button" className="ts-chip" onClick={() => toast.success(`Filter: ${c.split(':')[0]}`)}>{c} <ChevronDown aria-hidden="true" /></button>
          ))}
          <button type="button" className="ts-chip" aria-pressed={mine} onClick={() => setMine(!mine)}>Mine <span className="ts-chip__n">{mineCount}</span></button>
          <button type="button" className="ts-chip" aria-pressed={quiet} onClick={() => setQuiet(!quiet)}>Quiet 7+ days <span className="ts-chip__n">{quietCount}</span></button>
        </div>
        <p className="ts-small ts-muted" role="status">{quiet ? `${quietCount} quiet deals highlighted` : mine ? `${mineCount} of your deals highlighted` : 'Showing 18 open deals'}</p>

        <div className="ts-board" role="list" aria-label="Pipeline">
          {STAGES.map((s) => {
            const m = STAGE_META[s];
            const cards = open.filter((d) => d.stage === s);
            const base = DEALS.filter((d) => d.stage === s && (!sales || d.owner === 'BA')).length;
            const count = (sales ? 0 : m.count - base) + cards.length;
            return (
              <section key={s} className="ts-col" role="listitem" aria-label={`${s}: ${count} deals, ${m.total}`}>
                <header className="ts-col__head">
                  <span className="ts-col__dot" style={{ background: m.color }} aria-hidden="true" />
                  <h2>{s}</h2><span className="ts-muted">{count}</span>
                  {!ro && <button type="button" className="ts-iconbtn" aria-label={`Add a deal to ${s}`} onClick={() => toast.success(`New deal in ${s}.`)}><Plus aria-hidden="true" /></button>}
                </header>
                <p className="ts-col__sum"><strong className="cos-num">{m.total}</strong> <span className="ts-muted">{m.prob} · weighted {m.weighted}</span></p>
                {m.fx && <p className="ts-small ts-muted" style={{ margin: 0 }}>≈ includes AED 42,000 at today&apos;s rate (1 AED = PKR 76.4)</p>}
                {cards.map((d) => {
                  const dim = (quiet && !d.quiet) || (mine && d.owner !== me) || (needle.length >= 2 && !`${d.title} ${d.client}`.toLowerCase().includes(needle));
                  return (
                    <article key={d.id} className={`ts-deal${dim ? ' is-dim' : ''}${quiet && d.quiet ? ' is-quiet' : ''}`}>
                      <div className="ts-deal__top">
                        <Avatar name={d.client} kind="company" size={28} tone="blue" />
                        <div className="ts-cellstack">
                          <a className="ts-strong" href={`#/deals/${d.id}`}>{d.title}</a>
                          <span className="ts-muted ts-small">{d.client}</span>
                        </div>
                        {!ro && (
                          <Menu label={`Move ${d.title}`} align="end" trigger={<button type="button" className="ts-iconbtn" aria-label={`Move ${d.title}`}><MoreHorizontal aria-hidden="true" /></button>}>
                            {STAGES.filter((x) => x !== d.stage).map((x) => <MenuItem key={x} onSelect={() => move(d, x)}>Move to {x}</MenuItem>)}
                            <MenuItem onSelect={() => { put(`deal.stage.${d.id}`, 'Won'); toast.success(`${d.title} marked as won.`); }}>Mark won</MenuItem>
                            <MenuItem tone="danger" onSelect={() => { put(`deal.stage.${d.id}`, 'Lost'); toast.success(`${d.title} marked as lost.`); }}>Mark lost (asks for a reason)</MenuItem>
                          </Menu>
                        )}
                      </div>
                      <div className="ts-deal__mid">
                        <strong className="cos-num">{d.value}</strong>
                        <span className="ts-muted ts-small">{d.close}</span>
                        <Avatar name={OWNERS[d.owner]} size={24} tone={d.owner === 'AK' ? 'ink' : d.owner === 'BA' ? 'green' : 'blue'} aria-label={`Owner ${OWNERS[d.owner]}`} />
                      </div>
                      <div className="ts-deal__next">
                        <span className={`ts-dot ts-dot--${d.t}`} aria-hidden="true" />
                        <span className={d.t === 'warn' ? 'ts-tone-warn' : ''}>{d.next}</span>
                        <span className="ts-muted ts-small">{d.age}</span>
                      </div>
                    </article>
                  );
                })}
                <button type="button" className="ts-more" onClick={() => toast.success('Loads the rest of this stage.')}>{m.more}</button>
              </section>
            );
          })}
        </div>
        <a className="ts-wonlink" href="#/deals" aria-label="Won this month: 3 deals, PKR 4.2M. Open the won list">
          Won this month · {3 + won.length} · PKR 4.2M{won.length ? ` + ${won.map((w) => w.title).join(', ')}` : ''}
        </a>
      </div>

      {held && (
        <Dialog
          open
          onOpenChange={(o) => { if (!o) setHeld(null); }}
          title="Move to Negotiation"
          description={`${held.title} · ${held.client} · ${held.value}. This stage needs 2 more things.`}
          footer={
            <>
              <Button onClick={() => setHeld(null)}>Cancel, put it back</Button>
              <Button variant="primary" disabled={!contact} onClick={() => { put(`deal.stage.${held.id}`, 'Negotiation'); toast.success(`${held.title} moved to Negotiation.`); setHeld(null); setContact(''); }}>Move deal</Button>
            </>
          }
        >
          <div className="ts-form">
            <Field label="Decision-maker contact" required>
              <Select value={contact} onValueChange={setContact} placeholder="Choose a contact" options={[
                { value: 'main', label: held.id === 'sp' ? 'Dr. Hira Saleem · Owner, Shifa Physio' : `Main contact · ${held.client}` }, { value: 'add', label: '+ Add a contact' },
              ]} />
            </Field>
            <Field label="Expected close" required><Input defaultValue="15 Feb 2027" /></Field>
          </div>
        </Dialog>
      )}
    </TeamShell>
  );
}

/* ------------------------------------------------------------------ deal page */

function DealPage({ id }: { id: string }) {
  const { role, viewOnly, get, put } = useTeam();
  const toast = useToast();
  const deal = useDeals().find((d) => d.id === id);
  const sales = role === 'sales';
  const ro = viewOnly('deals') || (sales && deal?.owner !== 'BA');
  const canReopen = role === 'owner' || role === 'admin' || role === 'manager';
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);
  const [noContract, setNoContract] = useState(false);
  const [aiGone, setAiGone] = useState(false);
  const [kind, setKind] = useState('note');
  const [note, setNote] = useState('');
  const [extra, setExtra] = useState<Array<{ when: string; kind: string; what: string; by: string }>>([]);
  const [tasks, setTasks] = useState([
    { name: 'Proposal call with Faisal', meta: 'Today 15:00 · Ayesha · booked through your link', done: false },
    { name: 'Send Bahria Homes case study', meta: 'Due 2 Dec · Ayesha', done: false },
    { name: 'Ask Sara for a design timeline check', meta: 'Due 3 Dec · Ayesha', done: false },
    { name: 'Prepare v2 with content migration', meta: 'Done today 10:38 · Ayesha', done: true },
  ]);
  const [decision, setDecision] = useState('');
  const [budget, setBudget] = useState('');
  const [showNeg, setShowNeg] = useState(true);
  if (!deal) return <TeamShell active="deals"><div className="ts-page"><p>Deal not found.</p></div></TeamShell>;

  if (id !== 'mp') {
    // Compact page for the other cards: the full deal page is designed for Website redesign.
    return (
      <TeamShell active="deals">
        <div className="ts-page">
          <Crumbs items={[['Deals', '#/deals'], [deal.client], [deal.title]]} />
          <PageHeader title={deal.title} description={`${deal.client} · owner ${OWNERS[deal.owner]}`} />
          {ro && <ReadOnlyNote>Read only. No Edit, Move, Send or Mark won buttons for your role. Ask Ayesha if something needs changing.</ReadOnlyNote>}
          {deal.id === 'dr' && (
            <Alert tone="info" title="Multi-currency">Counted as PKR 3,192,000 in pipeline totals at 1 AED = PKR 76.00 (rate of 1 Dec). Invoices stay in AED.</Alert>
          )}
          <div className="ts-kpis5">
            <KpiTile variant="compact" size="sm" label="Value" value={deal.value} />
            <KpiTile variant="compact" size="sm" label="Stage" value={deal.stage} note={STAGE_META[deal.stage]?.prob ? `${STAGE_META[deal.stage].prob} chance to win` : undefined} />
            <KpiTile variant="compact" size="sm" label="Expected close" value={deal.close} />
            <KpiTile variant="compact" size="sm" label="Owner" value={OWNERS[deal.owner]} />
            <KpiTile variant="compact" size="sm" label="Next step" value={deal.next} />
          </div>
          {deal.id === 'dr' && <a className="cos-btn cos-btn--secondary cos-btn--md" href="#/quotes/Q-0091">Open quote Q-0091</a>}
          <p className="ts-small ts-muted">The full deal page is designed for <a href="#/deals/mp">Website redesign · Margalla Properties</a>.</p>
        </div>
      </TeamShell>
    );
  }

  const stage = get<string>('deal.stage.mp', 'Proposal sent');
  const isWon = stage === 'Won';
  const isLost = stage === 'Lost';
  const stageIdx = ['New', 'Qualified', 'Proposal sent', 'Negotiation'].indexOf(stage);
  const stages = [
    ['New', '19 Nov · 1 day'], ['Qualified', '20 Nov · 6 days'],
    ['Proposal sent', stageIdx === 2 ? 'Since 26 Nov · 5 days' : '26 Nov · 5 days'],
    ['Negotiation', stageIdx === 3 ? 'Since today' : 'Needs 2 fields'],
    ['Won or lost', isWon ? 'Won today' : isLost ? 'Lost today' : 'Close by 15 Dec'],
  ];
  const nowIdx = isWon || isLost ? 4 : stageIdx;
  const activity = [
    ...extra,
    ...(isWon ? [{ when: 'Just now', kind: 'Stage', what: 'Marked as won · PKR 1,850,000', by: 'Ayesha Khan' }] : []),
    ...(isLost ? [{ when: 'Just now', kind: 'Stage', what: 'Marked as lost · chose a competitor', by: 'Ayesha Khan' }] : []),
    { when: 'Today 11:31', kind: 'Quote', what: 'Faisal viewed Q-0087 v2 (3rd time) · 6 min 40 s · phone', by: 'Tracked automatically' },
    { when: 'Today 11:05', kind: 'Quote', what: 'Faisal ticked the care plan, then unticked it at 11:07', by: 'Tracked automatically' },
    { when: 'Today 10:41', kind: 'WhatsApp', what: 'Sent Q-0087 v2: "Your updated quote is ready"', by: 'Ayesha Khan · delivered and read' },
    { when: 'Today 10:02', kind: 'WhatsApp', what: 'Faisal: "Can you add content migration for our old listings?"', by: 'Faisal Qureshi' },
    { when: '29 Nov 16:00', kind: 'Call', what: '25 min with Faisal. Budget around PKR 2M, board meets in the 2nd week of December.', by: 'Ayesha Khan' },
    { when: '27 Nov 21:14', kind: 'Quote', what: 'Faisal viewed Q-0087 v1 (3rd time)', by: 'Tracked automatically' },
    { when: '26 Nov 12:20', kind: 'Stage', what: 'Moved from Qualified to Proposal sent', by: 'Ayesha Khan' },
  ];

  return (
    <TeamShell active="deals">
      <div className="ts-page">
        <Crumbs items={[['Deals', '#/deals'], ['Margalla Properties', '#/clients'], ['Website redesign']]} />
        <PageHeader
          title="Website redesign"
          description={<>
            <span className="ts-badges">
              {isWon ? <Badge tone="success">Won today · value locked</Badge> : isLost ? <Badge tone="danger">Lost today · chose a competitor</Badge> : <Badge tone="info">{stage}</Badge>}
              {!isWon && !isLost && <Badge tone="info">Quote viewed 3 times</Badge>}
            </span>{' '}
            <a href="#/clients">Margalla Properties</a> · Islamabad · Agency services pipeline · created 19 Nov from a referral by Dr. Sana Mir
          </>}
          actions={ro ? undefined : isWon || isLost ? (
            canReopen && <Button onClick={() => { put('deal.stage.mp', 'Proposal sent'); toast.success('Deal reopened. It returns to Proposal sent.'); }}>Reopen deal</Button>
          ) : (
            <>
              <a className="cos-btn cos-btn--secondary cos-btn--md" href="#/quotes">New quote version</a>
              <Button variant="danger-outline" onClick={() => setLost(true)}>Mark lost</Button>
              <Button variant="primary" onClick={() => setWon(true)}>Mark won</Button>
              <Menu align="end" trigger={<Button aria-label="More deal actions"><MoreHorizontal aria-hidden="true" /></Button>}>
                <MenuItem onSelect={() => toast.success('Move to another pipeline.')}>Move to another pipeline</MenuItem>
                <MenuItem onSelect={() => toast.success('Owner changed.')}>Change owner</MenuItem>
                <MenuItem tone="danger" onSelect={() => toast.success('Deleted. Undo for 10 s.')}>Delete deal</MenuItem>
              </Menu>
            </>
          )}
        />
        {ro && <ReadOnlyNote>Read only. No Edit, Move, Send or Mark won buttons for your role. Ask Ayesha if something needs changing.</ReadOnlyNote>}
        {isWon && <Alert tone="success" title="Won · PKR 1,850,000 · value locked">Changes go through the contract or a change request. Owner, Admin or Manager can reopen.</Alert>}
        {isLost && <Alert tone="neutral" title="Lost today · chose a competitor">Re-engage on 1 Jun 2027 · reminder set for Ayesha.</Alert>}

        <div className="ts-kpis6" aria-label="Deal summary">
          <KpiTile variant="compact" size="sm" label="Value" value="PKR 1,850,000" note="Before 16% tax · quote total PKR 2,146,000" />
          <KpiTile variant="compact" size="sm" label="Probability" value={isWon ? '100%' : isLost ? '0%' : stageIdx === 3 ? '75%' : '50%'} note="Stage default for Proposal sent" progress={isWon ? 100 : isLost ? 0 : stageIdx === 3 ? 75 : 50} progressText="chance to win" />
          <KpiTile variant="compact" size="sm" label="Weighted" value={stageIdx === 3 ? 'PKR 1,387,500' : 'PKR 925,000'} note="Counts in the PKR 9.4M pipeline" />
          <KpiTile variant="compact" size="sm" label="Expected close" value="15 Dec 2026" note="Same day the quote expires" />
          <KpiTile variant="compact" size="sm" label="Owner" value="Ayesha Khan" note="Owner since 19 Nov" />
          <KpiTile variant="compact" size="sm" label="Last activity" value="Today 11:31" note="Quote viewed on phone" />
        </div>

        <div className="ts-split">
          <div className="ts-stack">
            <Card variant="panel" as="section">
              <CardHeader title="Stage" />
              <p className="ts-small ts-muted">{ro ? 'Stage changes are not available for your role.' : 'Click a stage to move. Stage limit for Proposal sent: 7 days quiet.'}</p>
              <ol className="ts-stages" aria-label="Stages">
                {stages.map(([name, when], i) => (
                  <li key={name} aria-current={i === nowIdx ? 'step' : undefined} className={i < nowIdx ? 'is-done' : i === nowIdx ? 'is-now' : ''}>
                    <button type="button" disabled={ro || isWon || isLost || i === nowIdx || i === 4}
                      onClick={() => { if (i === 3) setShowNeg(true); else { put('deal.stage.mp', name); toast.success(`Moved to ${name}.`); } }}>
                      <strong>{name}</strong><span className="ts-small ts-muted">{when}</span>
                    </button>
                  </li>
                ))}
              </ol>
              {!ro && stageIdx === 2 && showNeg && (
                <div className="ts-neg">
                  <h3 className="ts-h3">Before moving to Negotiation</h3>
                  <p className="ts-small ts-tone-warn">{[decision, budget].filter((x) => !x).length} required fields are missing for the next stage</p>
                  <div className="ts-grid2">
                    <Field label="Decision date" required><Input placeholder="e.g. 10 Dec 2026" value={decision} onChange={(e) => setDecision(e.target.value)} /></Field>
                    <Field label="Budget confirmed by client" required>
                      <Select value={budget} onValueChange={setBudget} placeholder="Choose" options={['Yes, in writing', 'Yes, verbally', 'No'].map((v) => ({ value: v, label: v }))} />
                    </Field>
                    <Field label="Competitor"><Input placeholder="None known" /></Field>
                    <Field label="Spoke with decision maker"><Input defaultValue="Yes · call 29 Nov" /></Field>
                  </div>
                  <div><Button variant="primary" disabled={!decision || !budget} onClick={() => { put('deal.stage.mp', 'Negotiation'); toast.success('Moved to Negotiation (75%).'); }}>Save and move to Negotiation</Button></div>
                </div>
              )}
            </Card>

            {!ro && !aiGone && !isWon && !isLost && (
              <AISuggestion
                eyebrow="AI next step"
                actions={<>
                  <Button size="sm" variant="ai" onClick={() => { setTasks([{ name: 'Offer the 3-month care plan, ask for a decision date', meta: 'Today 15:00 · Ayesha', done: false }, ...tasks]); toast.success('Task added for 15:00.'); }}>Add as task for 15:00</Button>
                  <Button size="sm" onClick={() => toast.success('WhatsApp draft to Faisal is ready to check.')}>Draft WhatsApp</Button>
                  <Button size="sm" variant="quiet" onClick={() => setAiGone(true)}>Dismiss</Button>
                </>}
              >
                Faisal opened version 2 three times this morning and spent most of the time on Options. He ticked the care plan, then unticked it. In today&apos;s 15:00 call,
                offer the care plan for 3 months at PKR 75,000 and ask for a decision date so the deal can move to Negotiation.
                <span className="ts-small ts-muted ts-block">From quote views, WhatsApp and the 29 Nov call note · 11:35</span>
              </AISuggestion>
            )}

            <Card variant="panel" as="section">
              <CardHeader title="Quotes" action={ro ? undefined : <a href="#/quotes">+ New version</a>} />
              <Rows>
                {[
                  ['Q-0087 version 2', 'Sent today 10:41 on WhatsApp and email · valid until 15 Dec · viewed 3 times, last 11:31', 'Viewed 3 times', 'info', 'PKR 2,146,000'],
                  ['Q-0087 version 1', 'Sent 26 Nov · viewed 3 times · changes requested today 10:02: add content migration', 'Replaced by v2', 'neutral', 'PKR 1,972,000'],
                ].map(([n, d, s, t, tot]) => (
                  <li key={n} className="ts-row">
                    <div className="ts-cellstack"><a className="ts-strong" href="#/quotes">{n}</a><span className="ts-small ts-muted">{d}</span></div>
                    <div className="ts-cellstack ts-end"><Badge size="dense" tone={t as Tone}>{s}</Badge><strong className="cos-num">{tot}</strong></div>
                  </li>
                ))}
              </Rows>
              <p className="ts-small ts-muted">Contracts: {isWon && !noContract ? 'Website project agreement drafted from Q-0087 v2.' : 'none yet. The contract is drafted from the quote when Faisal accepts.'}</p>
            </Card>

            <Card variant="panel" as="section">
              <CardHeader title="Activity" />
              {!ro && (
                <div className="ts-composer" aria-label="Log activity">
                  <SegmentedControl aria-label="Activity type" value={kind} onValueChange={setKind} options={['Note', 'Call', 'Meeting', 'WhatsApp'].map((k) => ({ value: k.toLowerCase(), label: k }))} />
                  <div className="ts-composer__row">
                    <Input aria-label="Add a note" placeholder="Add a note. Type @ to mention someone." value={note} onChange={(e) => setNote(e.target.value)} />
                    <Button variant="primary" disabled={!note.trim()} onClick={() => { setExtra([{ when: 'Just now', kind: kind[0].toUpperCase() + kind.slice(1), what: note.trim(), by: 'You' }, ...extra]); setNote(''); }}>Save</Button>
                  </div>
                </div>
              )}
              <ol className="ts-activity">
                {activity.map((a, i) => (
                  <li key={i}><span className="ts-small ts-muted">{a.when}</span><Badge size="dense">{a.kind}</Badge><span className="ts-cellstack"><span>{a.what}</span><span className="ts-small ts-muted">{a.by}</span></span></li>
                ))}
              </ol>
              <button type="button" className="ts-linkbtn" onClick={() => toast.success('Stage history and older activities load here.')}>Show stage history and 6 older activities</button>
            </Card>
          </div>

          <aside className="ts-stack" aria-label="Deal details">
            <Card as="section">
              <CardHeader title="Contacts" level={3} action={ro ? undefined : <Button size="sm" variant="ghost" onClick={() => toast.success('Add a contact to this deal.')}>+ Add</Button>} />
              <Rows>
                {[['Faisal Qureshi', 'Director · +92 300 555 0142', 'Decision maker, signer'], ['Sobia Anwar', 'Marketing Manager', 'Day-to-day'], ['Tariq Mehmood', 'Finance Head', 'Approves payments']].map(([n, t, r]) => (
                  <li key={n} className="ts-person"><Avatar name={n} size={32} /><span className="ts-cellstack"><strong>{n}</strong><span className="ts-small ts-muted">{t}</span><span className="ts-small">{r}</span></span></li>
                ))}
              </Rows>
            </Card>
            <Card as="section">
              <CardHeader title="Tasks" level={3} action={ro ? undefined : <Button size="sm" variant="ghost" onClick={() => toast.success('New task on this deal.')}>+ Task</Button>} />
              <div className="ts-checks">
                {tasks.map((t, i) => (
                  <Checkbox key={t.name} checked={t.done} disabled={ro} label={t.name} description={t.meta}
                    onCheckedChange={(v) => setTasks(tasks.map((x, j) => (j === i ? { ...x, done: !!v } : x)))} />
                ))}
              </div>
            </Card>
            <Card as="section">
              <CardHeader title="Files" level={3} action={ro ? undefined : <Button size="sm" variant="ghost" leadingIcon={<Upload />} onClick={() => toast.success('Upload a file to this deal.')}>Upload</Button>} />
              <Rows>
                {[['Margalla brand guide.pdf', '4.2 MB · 20 Nov'], ['Current site audit.pdf', '1.1 MB · 22 Nov'], ['Sitemap draft v1.png', '640 KB · 24 Nov'], ['Q-0087 v2.pdf', '412 KB · today']].map(([n, m]) => (
                  <li key={n} className="ts-person"><FileText aria-hidden="true" className="ts-fileicon" /><span className="ts-cellstack"><a href="#/deals/mp" onClick={(e) => { e.preventDefault(); toast.success(`${n} opens in a preview.`); }}>{n}</a><span className="ts-small ts-muted">{m}</span></span></li>
                ))}
              </Rows>
            </Card>
          </aside>
        </div>
      </div>

      <Dialog
        open={won}
        onOpenChange={setWon}
        size="lg"
        title="Mark Website redesign as won"
        description="Margalla Properties · from accepted quote Q-0087 v2"
        footer={<>
          <Button onClick={() => setWon(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => { put('deal.stage.mp', 'Won'); setWon(false); toast.success(noContract ? 'Marked as won.' : 'Marked as won. The contract draft opens from Contracts.'); }}>{noContract ? 'Mark as won' : 'Mark as won and draft contract'}</Button>
        </>}
      >
        <div className="ts-form">
          <div className="ts-grid2">
            <Field label="Final value (before tax)" hint="Quote total PKR 2,146,000 incl. 16% tax"><Input prefix="PKR" defaultValue="1,850,000" /></Field>
            <Field label="Won on"><Input defaultValue="1 Dec 2026" /></Field>
          </div>
          <Field label="Main reason we won"><Select defaultValue="Scope and quality fit" options={['Price', 'Scope and quality fit', 'Speed', 'Referral or relationship', 'Other'].map((v) => ({ value: v, label: v }))} /></Field>
          <RadioGroup aria-label="What happens next" value={noContract ? 'none' : 'contract'} onValueChange={(v) => setNoContract(v === 'none')} options={[
            { value: 'contract', label: 'Create the contract now', description: 'Template "Website project agreement", filled from Q-0087 v2. Opens the contract editor; signers Faisal Qureshi, then you.' },
            { value: 'none', label: 'Won without a contract', description: 'For small jobs or when the client signs on paper. A note is required.' },
          ]} />
          {noContract && <Field label="Why no contract?" required hint="The Owner is told about deals over PKR 1M won without a contract."><Textarea rows={2} defaultValue="Faisal will sign our paper agreement at the board meeting on 10 Dec." /></Field>}
          <Checkbox defaultChecked label="Create project from the Website template (8 weeks, 4 milestones)" />
          <Checkbox defaultChecked label="Draft the 40% deposit invoice, PKR 858,400, after signing" />
          <Checkbox label="Post a win note to the team" />
          <p className="ts-small ts-muted">The value locks after saving. Owner, Admin or Manager can reopen the deal.</p>
        </div>
      </Dialog>

      <Dialog
        open={lost}
        onOpenChange={setLost}
        size="lg"
        title="Mark Website redesign as lost"
        description="Helps your win-rate report and the AI's next suggestions"
        footer={<>
          <Button onClick={() => setLost(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => { put('deal.stage.mp', 'Lost'); setLost(false); toast.success('Marked as lost. Re-engage reminder set for 1 Jun 2027.'); }}>Mark as lost</Button>
        </>}
      >
        <div className="ts-form">
          <Field label="Reason" required><Select defaultValue="Chose a competitor" options={['Price too high', 'Chose a competitor', 'No budget this year', 'Went quiet, no decision', 'Timing, maybe later', 'Scope not a fit', 'Other'].map((v) => ({ value: v, label: v }))} /></Field>
          <div className="ts-grid2">
            <Field label="Competitor"><Input defaultValue="PixelCraft Studio, Lahore" /></Field>
            <Field label="Their price, if known"><Input defaultValue="PKR 1,450,000" /></Field>
          </div>
          <Field label="What happened"><Textarea rows={3} defaultValue="Board chose the cheaper offer. Faisal liked our design work and asked us to stay in touch for the Phase 2 listings portal." /></Field>
          <Field label="Re-engage on" hint="Ayesha gets a task and a check-in draft that day."><Input defaultValue="1 Jun 2027" /></Field>
          <Checkbox defaultChecked label="Withdraw Q-0087 v2 (the client link will say it is no longer available)" />
          <Checkbox defaultChecked label="Close the 3 open tasks on this deal" />
          <Checkbox label="Send Faisal a polite thank-you message" />
          <p className="ts-small ts-muted">You can reopen a lost deal later. It returns to Proposal sent.</p>
        </div>
      </Dialog>
    </TeamShell>
  );
}

/* ------------------------------------------------------------------ quotes */

type QLine = { id: string; section: string; name: string; desc: string; qty: number; unit: string; price: number; disc: number; optional?: boolean; chosen?: boolean };
const Q_LINES: QLine[] = [
  { id: 'ux', section: 'Discovery and design', name: 'UX research and sitemap', desc: 'Interviews with 2 sales staff, analytics review, sitemap', qty: 1, unit: 'project', price: 250000, disc: 0 },
  { id: 'ui', section: 'Discovery and design', name: 'UI design, page templates', desc: 'Desktop and mobile, 2 rounds of changes each', qty: 12, unit: 'template', price: 35000, disc: 0 },
  { id: 'build', section: 'Build and launch', name: 'Next.js build and content editor', desc: 'Listings, project pages, enquiry and site-visit forms', qty: 1, unit: 'project', price: 900000, disc: 0 },
  { id: 'mig', section: 'Build and launch', name: 'Content migration', desc: 'Move 140 listings and 30 blog posts', qty: 1, unit: 'lot', price: 150000, disc: 0, optional: true, chosen: true },
  { id: 'seo', section: 'Build and launch', name: 'Search set-up', desc: 'Technical SEO, Google Business Profile, Search Console', qty: 1, unit: 'project', price: 130000, disc: 0 },
  { id: 'care', section: 'After launch', name: 'Care plan', desc: 'Updates, backups and 6 h of changes a month', qty: 6, unit: 'month', price: 25000, disc: 0, optional: true, chosen: false },
];
const n0 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });
const lineTotal = (l: QLine) => Math.round(l.qty * l.price * (1 - l.disc / 100));

function Quotes({ sub }: { sub: string[] }) {
  const { role } = useTeam();
  const id = sub[0] ?? (role === 'sales' ? 'Q-0091' : 'Q-0087');
  return id === 'Q-0091' ? <QuoteDesertRose /> : <QuoteEditor />;
}

function QuoteTabs({ current }: { current: string }) {
  return (
    <div className="ts-views" role="group" aria-label="Open quotes">
      <a href="#/quotes/Q-0087" aria-current={current === 'Q-0087' ? 'page' : undefined}>Q-0087 · Margalla Properties</a>
      <a href="#/quotes/Q-0091" aria-current={current === 'Q-0091' ? 'page' : undefined}>Q-0091 · Desert Rose Interiors</a>
    </div>
  );
}

function QuoteEditor() {
  const { role, viewOnly, get, put } = useTeam();
  const toast = useToast();
  const ro = viewOnly('quotes');
  const ownerish = role === 'owner' || role === 'admin';
  const sent = get<boolean>('quote.sent', false);
  const locked = ro || sent;
  const [lines, setLines] = useState(Q_LINES);
  const [model, setModel] = useState('milestones');
  const [term, setTerm] = useState('6 months');
  const [sending, setSending] = useState(false);
  const [approval, setApproval] = useState(false);
  const [props, setProps] = useState([
    ['Understanding of your needs', 'AI draft · from the discovery call notes', true], ['Approach', 'AI draft · edited by Ayesha', true],
    ['Deliverables', 'Written by Ayesha · 210 words', true], ['Timeline: 8 weeks, 4 milestones', 'From the Website project template', true],
    ['Why us', 'Switched off for this client', false], ['Terms', 'Workspace default terms · 40/30/30 milestones', true],
  ] as Array<[string, string, boolean]>);
  const [files, setFiles] = useState([
    ['Case study: Al Noor Dental patient app.pdf', 'From the knowledge base · 2.1 MB · 8 pages'], ['Coconut Studio portfolio 2026.pdf', 'Uploaded by Ayesha · 6.4 MB'],
  ]);
  const [kept, setKept] = useState(false);
  const counted = lines.filter((l) => !l.optional || l.chosen);
  const gross = counted.reduce((a, l) => a + l.qty * l.price, 0);
  const subtotal = counted.reduce((a, l) => a + lineTotal(l), 0);
  const discounts = gross - subtotal;
  const tax = Math.round(subtotal * 0.16);
  const total = subtotal + tax;
  const overLimit = lines.some((l) => l.disc > 15);
  const needsApproval = overLimit && !ownerish;
  const upd = (id: string, patch: Partial<QLine>) => setLines(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const sections = ['Discovery and design', 'Build and launch', 'After launch'];
  const on = props.filter((p) => p[2]).length + 1;

  return (
    <TeamShell active="quotes">
      <div className="ts-page">
        <Crumbs items={[['Deals', '#/deals'], ['Website redesign', '#/deals/mp'], ['Quote']]} />
        <QuoteTabs current="Q-0087" />
        <PageHeader
          title="Q-0087 · Margalla Properties"
          description={<span className="ts-badges">{sent ? <><Badge tone="info">Sent · version 2 · locked</Badge></> : <><Badge>Draft · version 2</Badge><span className="ts-small ts-muted">Saved 10 s ago</span></>}</span>}
          actions={ro ? undefined : sent ? (
            <>
              <a className="cos-btn cos-btn--secondary cos-btn--md" href="/prototype?fresh=1#/quote" target="_blank" rel="noreferrer">Open quote page</a>
              <Button onClick={() => { put('quote.sent', false); toast.success('Q-0087 v3 created as a draft. The client still sees v2 until you send.'); }}>Revise (creates version 3)</Button>
            </>
          ) : (
            <>
              <Button onClick={() => toast.success('Preview opens the client page exactly as Faisal will see it.')}>Preview as client</Button>
              {needsApproval
                ? <Button variant="primary" onClick={() => setApproval(true)}>Request approval</Button>
                : <Button variant="primary" onClick={() => setSending(true)}>Send quote</Button>}
            </>
          )}
        />
        {ro && <ReadOnlyNote>View only: {role === 'finance' ? 'Finance reads quotes; Sales and the Owner edit and send them.' : 'no edits, no sending.'}</ReadOnlyNote>}
        {sent && (
          <Alert tone="info" title="Sent 1 Dec, 14:20 to Faisal Qureshi.">
            Sent quotes can&apos;t be edited. Revise copies this version to a new draft, Q-0087 v3, with the same number. The client&apos;s link always shows the latest sent version, and the client can only accept the latest one.
          </Alert>
        )}

        <div className="ts-split">
          <div className="ts-stack">
            <Card variant="panel" as="section">
              <CardHeader title="Pricing model" />
              <p className="ts-small ts-muted">Drives the invoices once the deal is won</p>
              <SegmentedControl aria-label="Pricing model" value={model} onValueChange={setModel} disabled={locked}
                options={[{ value: 'one-time', label: 'One-time' }, { value: 'retainer', label: 'Monthly retainer' }, { value: 'milestones', label: 'Milestones' }, { value: 'hybrid', label: 'Hybrid' }]} />
              {model === 'milestones' && (
                <>
                  <table className="ts-table">
                    <thead><tr><th>Milestone</th><th>Split</th><th>Invoice is due on</th><th className="ts-num">Amount</th></tr></thead>
                    <tbody>
                      {[['Deposit', 40, 'Contract signed'], ['Design approved', 30, 'Milestone "Design" approved by the client'], ['Launch', 30, 'Milestone "Launch" done']].map(([n, p, w]) => (
                        <tr key={n as string}><td className="ts-strong">{n}</td><td>{p}%</td><td className="ts-muted">{w}</td><td className="ts-num">PKR {n0(Math.round(total * (p as number) / 100))}</td></tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="ts-row ts-small"><span>{!locked && <button type="button" className="ts-linkbtn" onClick={() => toast.success('Milestone added.')}>+ Milestone</button>}</span><span className="ts-muted">Split by: % · fixed amounts · <span className="ts-tone-good">100% allocated</span></span></div>
                </>
              )}
              {model === 'retainer' && (
                <div className="ts-form">
                  <Field label="Term"><Select value={term} onValueChange={setTerm} disabled={locked} options={['3 months', '6 months', '12 months'].map((v) => ({ value: v, label: v }))} /></Field>
                  <p className="ts-small ts-muted">Billed monthly on the 1st. Items below become the monthly fee. Totals show the monthly and total contract value.</p>
                </div>
              )}
              {model === 'one-time' && <p className="ts-small ts-muted">One invoice for the full total when the deal is won. Payment due 14 days after the invoice date.</p>}
              {model === 'hybrid' && <p className="ts-small ts-muted">One-time sections (split by milestones) plus a monthly retainer section. Mark a section as &quot;Monthly&quot; from its ⋯ menu; the totals show both.</p>}
            </Card>

            <Card variant="panel" as="section">
              <CardHeader title="Items" />
              <p className="ts-small ts-muted">Prices in PKR · prices and taxes are copied from the catalog</p>
              <div className="ts-scroll">
                <table className="ts-table ts-items">
                  <thead><tr><th>Item</th><th className="ts-num">Qty</th><th>Unit</th><th className="ts-num">Unit price</th><th className="ts-num">Disc. %</th><th className="ts-num">Tax</th><th className="ts-num">Line total</th></tr></thead>
                  {sections.map((s) => {
                    const ls = lines.filter((l) => l.section === s);
                    const st = ls.filter((l) => !l.optional || l.chosen).reduce((a, l) => a + lineTotal(l), 0);
                    const allOpt = ls.every((l) => l.optional && !l.chosen);
                    return (
                      <tbody key={s}>
                        <tr className="ts-section"><td colSpan={7}><strong>{s}</strong> <span className="ts-muted ts-small">{allOpt ? 'optional' : `${ls.length} items`}</span></td></tr>
                        {ls.map((l) => (
                          <tr key={l.id} className={l.optional && !l.chosen ? 'is-optional' : ''}>
                            <td>
                              <span className="ts-cellstack">
                                <span className="ts-strong">{l.name} {l.optional && (
                                  <button type="button" className="ts-optchip" disabled={locked} aria-pressed={!!l.chosen} onClick={() => upd(l.id, { chosen: !l.chosen })}>
                                    {l.chosen ? 'Optional · chosen' : 'Optional · client decides'}
                                  </button>
                                )}</span>
                                <span className="ts-small ts-muted">{l.desc}</span>
                              </span>
                            </td>
                            <td className="ts-num">{locked ? l.qty : <input className="ts-cellinput" aria-label={`Quantity for ${l.name}`} type="number" min={0} value={l.qty} onChange={(e) => upd(l.id, { qty: Math.max(0, Number(e.target.value) || 0) })} />}</td>
                            <td className="ts-muted">{l.unit}</td>
                            <td className="ts-num">{locked ? n0(l.price) : <input className="ts-cellinput ts-cellinput--wide" aria-label={`Unit price for ${l.name}`} type="number" min={0} step={1000} value={l.price} onChange={(e) => upd(l.id, { price: Math.max(0, Number(e.target.value) || 0) })} />}</td>
                            <td className="ts-num">{locked ? `${l.disc}%` : <input className={`ts-cellinput${l.disc > 15 ? ' is-over' : ''}`} aria-label={`Discount % for ${l.name}`} type="number" min={0} max={100} value={l.disc} onChange={(e) => upd(l.id, { disc: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} />}</td>
                            <td className="ts-num ts-muted">16%</td>
                            <td className="ts-num ts-strong">{n0(lineTotal(l))}</td>
                          </tr>
                        ))}
                        <tr className="ts-subtotal"><td colSpan={6}>{s} subtotal{allOpt ? ' (not included)' : ''}</td><td className="ts-num">PKR {n0(st)}</td></tr>
                      </tbody>
                    );
                  })}
                </table>
              </div>
              {!locked && (
                <div className="ts-actions-row">
                  {['+ From catalog', '+ Custom line', '+ Optional item', '+ Section'].map((a) => <Button key={a} size="sm" variant="dashed" onClick={() => toast.success(`${a.slice(2)} added.`)}>{a}</Button>)}
                </div>
              )}
              <p className={overLimit ? 'ts-small ts-tone-warn' : 'ts-small ts-muted'}>
                Any line discount over 15% asks for approval before sending.{overLimit && (ownerish ? ' You are the Owner, so no approval is needed.' : " Above 15% needs a manager's approval.")}
              </p>
            </Card>

            <Card variant="panel" as="section">
              <CardHeader title="Proposal text" action={locked ? undefined : <Button size="sm" variant="ai" onClick={() => toast.success('AI rewrote all switched-on sections from the deal notes.')}>Write all with AI</Button>} />
              <p className="ts-small ts-muted">{on} of 7 sections on. A section switched off is left out of the web view and the PDF.</p>
              <div className="ts-propsec">
                <div className="ts-row"><Switch checked aria-label="Include Overview" disabled={locked} /><strong>Overview</strong><Badge size="dense" tone="ai">{kept ? 'AI draft · kept' : 'AI draft · from deal notes and 2 past wins'}</Badge></div>
                <p className="ts-proptext">Margalla Properties wants a faster website that turns visitors into site-visit bookings. We will redesign 12 page templates, rebuild the site on Next.js with an easy content editor, move your existing listings across, and set up search basics so new projects are found on Google from launch day.</p>
                {!locked && !kept && (
                  <div className="ts-actions-row">
                    <Button size="sm" variant="ai-solid" onClick={() => setKept(true)}>Keep</Button>
                    {['Regenerate', 'Shorter', 'More formal'].map((a) => <Button key={a} size="sm" variant="ai" onClick={() => toast.success(`Overview: ${a.toLowerCase()}.`)}>{a}</Button>)}
                    <Button size="sm" onClick={() => toast.success('Edit the Overview text.')}>Edit</Button>
                  </div>
                )}
              </div>
              {props.map(([name, src, isOn], i) => (
                <div key={name} className="ts-propsec">
                  <div className="ts-row">
                    <Switch checked={isOn} disabled={locked} aria-label={`Include ${name}`} onCheckedChange={(v) => setProps(props.map((p, j) => (j === i ? [p[0], v ? p[1].replace('Switched off for this client', 'Workspace default text') : 'Switched off for this client', v] : p)))} />
                    <strong className={isOn ? '' : 'ts-muted'}>{name}</strong>
                    <span className="ts-small ts-muted">{src}</span>
                  </div>
                </div>
              ))}
            </Card>

            <Card variant="panel" as="section">
              <CardHeader title={`Attachments · ${files.length}`} action={locked ? undefined : <span className="ts-inline-actions"><Button size="sm" onClick={() => toast.success('Pick from the knowledge base.')}>+ From knowledge base</Button><Button size="sm" leadingIcon={<Upload />} onClick={() => toast.success('Upload a PDF.')}>Upload</Button></span>} />
              <p className="ts-small ts-muted">Case studies and portfolio. The client sees them on the proposal page and can download them.</p>
              <Rows>
                {files.map(([n, m]) => (
                  <li key={n} className="ts-row">
                    <span className="ts-person"><FileText aria-hidden="true" className="ts-fileicon" /><span className="ts-cellstack"><span className="ts-strong">{n}</span><span className="ts-small ts-muted">{m}</span></span></span>
                    {!locked && <Button size="sm" variant="ghost" aria-label={`Remove ${n}`} onClick={() => setFiles(files.filter((f) => f[0] !== n))}>Remove</Button>}
                  </li>
                ))}
              </Rows>
            </Card>
          </div>

          <aside className="ts-stack ts-sticky" aria-label="Quote summary">
            <Card variant="panel" as="section">
              <CardHeader title="Summary" />
              <KeyValueList items={[
                { label: 'Subtotal', value: `PKR ${n0(gross)}` },
                { label: 'Discounts', value: discounts ? `−PKR ${n0(discounts)}` : 'PKR 0', tone: discounts ? 'danger' : 'default' },
                { label: `Sales tax 16% (on PKR ${n0(subtotal)})`, value: `PKR ${n0(tax)}` },
                { label: 'Total', value: `PKR ${n0(total)}`, total: true },
              ]} />
              <p className="ts-small ts-muted">Paid in 3 milestones: 40%, 30%, 30%. {lines.find((l) => l.id === 'care')?.chosen ? 'The 6-month care plan is included.' : 'Optional 6-month care plan (PKR 150,000 + tax) is not included until the client ticks it.'}</p>
            </Card>
            <Card variant="panel" as="section">
              <CardHeader title="Settings" />
              <div className="ts-form">
                <Field label="Valid until"><Input defaultValue="15 Dec 2026" readOnly={locked} /></Field>
                <Field label="Signer at client"><Input defaultValue="Faisal Qureshi, Director" readOnly={locked} /></Field>
                <Checkbox defaultChecked disabled={locked} label="Ask for a code before accepting (over PKR 1M)" />
                <Checkbox defaultChecked disabled={locked} label="Create the contract when accepted" />
              </div>
            </Card>
            <Card variant="panel" as="section">
              <CardHeader title="History" />
              <Rows>
                <li className="ts-small">v1 sent 26 Nov · viewed 3 times · client asked for content migration</li>
                <li className="ts-small">v2 adds content migration (+PKR 150,000){sent ? ' · sent 1 Dec 14:20' : ''}</li>
              </Rows>
            </Card>
          </aside>
        </div>
      </div>

      <Dialog
        open={sending}
        onOpenChange={setSending}
        size="lg"
        title="Send Q-0087 v2 to Faisal Qureshi"
        description={`PKR ${n0(total)} with tax · valid until 15 Dec 2026`}
        footer={<>
          <Button onClick={() => setSending(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => { put('quote.sent', true); setSending(false); toast.success('Quote sent on WhatsApp and email. You will see when Faisal opens it.'); }}>Send quote</Button>
        </>}
      >
        <div className="ts-form">
          <Field label="To"><Input defaultValue="Faisal Qureshi · +92 300 555 0142 · faisal@margallaproperties.pk" readOnly /></Field>
          <Checkbox defaultChecked label="WhatsApp" description="Template quote_ready · link to the quote page" />
          <Checkbox defaultChecked label="Email" description="With the PDF attached" />
          <Field label="Message"><Textarea rows={3} defaultValue="Assalam o Alaikum Faisal sahib, your updated quote with content migration is ready. You can choose the care plan on the page." /></Field>
        </div>
      </Dialog>

      <Dialog
        open={approval}
        onOpenChange={setApproval}
        title="Ask for approval to send"
        description={`Q-0087 · Website redesign · PKR ${n0(total)} with tax`}
        footer={<>
          <Button onClick={() => setApproval(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => { setApproval(false); toast.success('Sent to Ayesha Khan in Approvals, Today and WhatsApp. The quote waits for approval.'); }}>Send for approval</Button>
        </>}
      >
        <div className="ts-form">
          <p className="ts-small">A line discount is above 15%. Ayesha Khan (Owner) or Admin Omar Farooq decides.</p>
          <Field label="Note for the approver" optional><Textarea rows={3} /></Field>
          <p className="ts-small ts-muted">The quote stays &quot;Waiting for approval&quot; and can&apos;t be sent until approved.</p>
        </div>
      </Dialog>
    </TeamShell>
  );
}

function QuoteDesertRose() {
  const { role, viewOnly, get, put } = useTeam();
  const toast = useToast();
  const ro = viewOnly('quotes');
  const sales = role === 'sales';
  const decider = role === 'owner' || role === 'admin';
  const disc = get<'pending' | 'approved' | 'rejected' | 'withdrawn'>('discount', 'pending');
  const [ask, setAsk] = useState(false);
  const [pct, setPct] = useState('18');
  const p = disc === 'rejected' ? 15 : Number(pct) || 0;
  const cut = Math.round(42000 * p / 100);
  const lines = [['Brand strategy workshop', 'AED 6,000'], ['Logo and identity refresh', 'AED 16,000'], ['Brand guidelines, 40 pages', 'AED 9,000'], ['Stationery and showroom templates', 'AED 11,000']];
  const status = { pending: ['Waiting for approval', 'warning'], approved: ['Approved · ready to send', 'success'], rejected: ['Draft · discount reset to 15%', 'neutral'], withdrawn: ['Draft · needs approval', 'neutral'] }[disc] as [string, Tone];

  return (
    <TeamShell active="quotes">
      <div className="ts-page">
        <Crumbs items={[['Deals', '#/deals'], ['Brand refresh', '#/deals/dr'], ['Quote']]} />
        <QuoteTabs current="Q-0091" />
        <PageHeader
          title="Q-0091 · Desert Rose Interiors"
          description={<span className="ts-badges"><Badge tone={status[1]}>{status[0]}</Badge><span className="ts-small ts-muted">Brand refresh · Dubai · owner Bilal Ahmed</span></span>}
          actions={ro ? undefined : (
            <>
              <Button onClick={() => toast.success('Preview opens the client page.')}>Preview as client</Button>
              {disc === 'pending' && sales && <Button variant="danger-outline" onClick={() => { put('discount', 'withdrawn'); toast.success('Request withdrawn. The quote is a draft again.'); }}>Withdraw request</Button>}
              {disc === 'pending' && decider && <a className="cos-btn cos-btn--primary cos-btn--md" href="#/approvals">Decide in Approvals</a>}
              {(disc === 'withdrawn') && <Button variant="primary" onClick={() => setAsk(true)}>Ask for discount approval</Button>}
              {(disc === 'pending' || disc === 'approved' || disc === 'rejected') && !(disc === 'pending' && decider) && (
                <Button variant="primary" disabled={disc === 'pending'} onClick={() => toast.success('Q-0091 sent to Layla on WhatsApp and email.')}>Send quote</Button>
              )}
            </>
          )}
        />
        {ro && <ReadOnlyNote>View only.</ReadOnlyNote>}
        {disc === 'pending' && (
          <Alert tone="warning" title={sales ? 'Waiting for Ayesha Khan (Owner)' : 'Needs approval'}>
            {sales
              ? "You can't approve your own request. Asked yesterday 17:20. Editing the quote withdraws the request; a new discount over the limit asks again. Approved: Send unlocks and you are told. Rejected: the approver's note shows here and the quote stays a draft."
              : 'Bilal Ahmed (Sales) asks for an 18% discount. Limit is 15%. The quote stays locked for sending until someone approves.'}
          </Alert>
        )}
        {disc === 'approved' && <Alert tone="success" title="Approved by Ayesha · 10:12">18% applied. Quote Q-0091 is ready to send.</Alert>}
        {disc === 'rejected' && <Alert tone="danger" title="Rejected · 10:12">&quot;Stay at 15%; offer faster delivery instead.&quot; Discount reset to 15%. You can ask again with a new reason.</Alert>}
        {disc === 'withdrawn' && <Alert tone="neutral" title="Request withdrawn">The quote is a draft. Your limit is 15%; anything above asks for approval before sending.</Alert>}

        <div className="ts-split">
          <Card variant="panel" as="section">
            <CardHeader title="Items" />
            <p className="ts-small ts-muted">Prices in AED · Sales view: no cost or margin shown</p>
            <Rows>
              {lines.map(([n, t]) => <li key={n} className="ts-row"><span>{n}</span><strong className="cos-num">{t}</strong></li>)}
            </Rows>
          </Card>
          <aside className="ts-stack">
            <Card variant="panel" as="section">
              <CardHeader title="Summary" />
              <KeyValueList items={[
                { label: 'Subtotal', value: 'AED 42,000' },
                { label: `Discount ${p}%`, value: `−AED ${n0(cut)}`, tone: 'danger' },
                { label: 'New subtotal', value: `AED ${n0(42000 - cut)}`, total: true },
              ]} />
              {p > 15 && <p className="ts-small ts-tone-warn">{p - 15} points over your limit: AED {n0(cut - 6300)} more than a 15% discount (AED 35,700).</p>}
            </Card>
          </aside>
        </div>
      </div>

      <Dialog
        open={ask}
        onOpenChange={setAsk}
        size="lg"
        title="Ask for discount approval"
        description="Your limit is 15%. The quote stays locked for sending until someone approves."
        footer={<>
          <Button variant="ghost" onClick={() => { setPct('15'); setAsk(false); put('discount', 'approved'); toast.success('15% applied. No approval needed; you can send the quote.'); }}>Use 15% instead, no approval</Button>
          <Button onClick={() => setAsk(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => { put('discount', 'pending'); setAsk(false); toast.success('Sent to Ayesha Khan. You will be told on WhatsApp and in the app.'); }}>Send for approval</Button>
        </>}
      >
        <div className="ts-form">
          <KeyValueList items={[
            { label: 'Subtotal', value: 'AED 42,000' }, { label: `Discount ${pct}%`, value: `−AED ${n0(Math.round(42000 * (Number(pct) || 0) / 100))}`, tone: 'danger' },
            { label: 'New subtotal', value: `AED ${n0(42000 - Math.round(42000 * (Number(pct) || 0) / 100))}`, total: true },
          ]} />
          <Field label="Discount" hint="Above 15% needs approval"><Input suffix="%" value={pct} onChange={(e) => setPct(e.target.value.replace(/[^0-9]/g, ''))} /></Field>
          <Field label="Why does this deal need it?" required>
            <Textarea rows={3} defaultValue="Layla is comparing us with a Dubai studio quoting AED 35,000. She will sign this week if we match, and she has a showroom signage project (about AED 18,000) for January." />
          </Field>
          <Alert tone="info" title="Goes to: Ayesha Khan (Owner)">The Sales team has no manager, so the Owner decides. Admin Omar Farooq can also approve if Ayesha is away.</Alert>
        </div>
      </Dialog>
    </TeamShell>
  );
}

/* ------------------------------------------------------------------ contracts */

function Contracts() {
  const { role, viewOnly, get, put } = useTeam();
  const toast = useToast();
  const ro = viewOnly('contracts');
  const owner = role === 'owner' || role === 'admin';
  const done = get<boolean>('countersigned', false);
  const [confirm, setConfirm] = useState(false);
  const [certOpen, setCertOpen] = useState(false);
  const countersign = () => { put('countersigned', true); toast.success('Countersigned. The final PDF with the audit certificate went to Dr. Sana Mir and Nadia Iqbal.'); };
  const audit = [
    ['28 Nov 14:05', 'Created from Q-0081 by Sara Javed', 'Chrome, Mac · 182.180.54.11'],
    ['28 Nov 14:08', 'Approved internally by Ayesha Khan (value over PKR 2,000,000)', 'Chrome, Mac · 182.180.54.11'],
    ['28 Nov 14:10', 'Sent to Dr. Sana Mir on WhatsApp and email', 'System'],
    ['29 Nov 20:31', 'Opened by Dr. Sana Mir', 'iPhone · Islamabad · 39.48.112.20'],
    ['30 Nov 10:00', 'Reminder 1 sent on WhatsApp, read 10:14', 'System'],
    ['1 Dec 09:31', 'Opened by Dr. Sana Mir', 'iPhone · Islamabad · 39.48.112.20'],
    ['1 Dec 09:38', 'Code sent to +92 333 •••7781 and entered', 'iPhone · 39.48.112.20'],
    ['1 Dec 09:40', 'Signed by Dr. Sana Mir (typed name "Sana Mir")', 'iPhone · Islamabad · 39.48.112.20'],
    ['1 Dec 09:40', 'Sent to Ayesha Khan to countersign', 'System'],
    ...(done ? [['1 Dec, now', 'Countersigned by Ayesha Khan · final PDF sealed', 'Chrome, Mac · 182.180.54.11']] : []),
  ];

  return (
    <TeamShell active="contracts">
      <div className="ts-page">
        <Crumbs items={[['Clients', '#/clients'], ['Crescent Clinics', '#/clients'], ['Contract C-0029']]} />
        <PageHeader
          title="C-0029 · Social media retainer, 12 months"
          description={<>
            <Badge tone={done ? 'success' : 'warning'}>{done ? 'Signed by both' : 'Waiting for your countersignature'}</Badge>{' '}
            <a href="#/clients">Crescent Clinics</a> · from quote <a href="#/quotes">Q-0081</a>, accepted 27 Nov · drafted by Sara Javed · template Monthly retainer v2
          </>}
          actions={
            <>
              <Button leadingIcon={<Download />} onClick={() => toast.success('C-0029.pdf downloaded.')}>Download PDF</Button>
              {owner && (
                <Menu align="end" label="Contract actions" width={320} trigger={<Button aria-label="Contract actions: change signer, upload signed copy, amend, void, terminate">Contract actions <ChevronDown aria-hidden="true" /></Button>}>
                  {[
                    ['Change signer', 'Before that person signs · old link stops at once'], ['Upload signed copy', 'Client signed on paper'],
                    ['Amend', 'Owner or Admin · amendment signed the same way'], ['Void and revise', 'Owner or Admin · cancels signatures, sends a new version'],
                    ['Void', 'Owner or Admin · before it is fully signed'], ['Terminate', 'Owner or Admin · signed contracts only'],
                  ].map(([t, d], i) => <MenuItem key={t} description={d} tone={i >= 4 ? 'danger' : 'default'} onSelect={() => toast.success(`${t}: opens a dialog.`)}>{t}</MenuItem>)}
                </Menu>
              )}
              {owner && !done && <Button variant="primary" onClick={() => setConfirm(true)}>Countersign as Owner</Button>}
            </>
          }
        />
        {ro && <ReadOnlyNote>Read only for your role.</ReadOnlyNote>}
        {!done && (
          <Alert tone="warning" title="Dr. Sana Mir signed today at 09:40." action={owner ? <Button size="sm" variant="primary" onClick={() => setConfirm(true)}>Review and countersign</Button> : undefined}>
            {owner ? 'Your countersignature is the last step. The retainer project and 12 monthly invoices start once you sign.' : 'Ayesha Khan (Owner) countersigns next. The retainer project and 12 monthly invoices start once she signs.'}
          </Alert>
        )}
        {done && <Alert tone="success" title="Signed by both.">The final PDF with the audit certificate was sent to Dr. Sana Mir and Nadia Iqbal. Invoice schedule switched on.</Alert>}

        <div className="ts-kpis5" aria-label="Key dates and value">
          <KpiTile variant="compact" size="sm" label="Monthly fee" value="PKR 180,000" note="PKR 208,800 with 16% tax" />
          <KpiTile variant="compact" size="sm" label="Contract value" value="PKR 2,160,000" note="12 months, before tax" />
          <KpiTile variant="compact" size="sm" label="Starts" value="1 Dec 2026" note="Invoices on the 1st, due in 15 days" />
          <KpiTile variant="compact" size="sm" label="Ends" value="30 Nov 2027" note="Auto-renews · notice 30 days" />
          <KpiTile variant="compact" size="sm" label="Renewal alert" value="1 Oct 2027" note="60 days before the end" />
        </div>

        <div className="ts-split">
          <div className="ts-stack">
            <Card variant="panel" as="section">
              <CardHeader title="Signing status" action={<span className="ts-small ts-muted">In order · {done ? 2 : 1} of 2 signed</span>} />
              <ol className="ts-signers">
                <li><span className="ts-signers__n is-done">1</span><span className="ts-cellstack"><strong>Dr. Sana Mir</strong><span className="ts-small ts-muted">Crescent Clinics · Medical Director</span><span className="ts-small">Today 09:40 from the WhatsApp link · code verified · viewed 3 times</span></span><Badge tone="success">Signed</Badge></li>
                <li><span className={`ts-signers__n ${done ? 'is-done' : 'is-wait'}`}>2</span><span className="ts-cellstack"><strong>Ayesha Khan</strong><span className="ts-small ts-muted">Coconut Studio · Owner, countersigns</span><span className="ts-small">{done ? 'Just now in the app' : 'Your turn since 09:40 · in-app reminder tomorrow 09:00'}</span></span><Badge tone={done ? 'success' : 'warning'}>{done ? 'Signed' : 'Waiting for you'}</Badge></li>
              </ol>
            </Card>
            <Card variant="panel" as="section">
              <CardHeader title="Audit certificate" action={<Button size="sm" onClick={() => setCertOpen(!certOpen)}>{done ? 'Download audit certificate' : 'Preview audit certificate'}</Button>} />
              <p className="ts-small ts-muted">Attached to the final PDF after the last signature · document fingerprint SHA-256 3f9a 61c0 … 8b2e c21e</p>
              <div className="ts-scroll">
                <table className="ts-table">
                  <thead><tr><th>Time (PKT)</th><th>Event</th><th>Device and IP</th></tr></thead>
                  <tbody>{audit.map(([w, e, d], i) => <tr key={i}><td className="ts-nowrap ts-muted">{w}</td><td>{e}</td><td className="ts-small ts-muted">{d}</td></tr>)}</tbody>
                </table>
              </div>
            </Card>
            <Card variant="panel" as="section">
              <CardHeader title="Other contract states" level={3} />
              <Rows>
                <li className="ts-row"><span className="ts-cellstack"><strong>C-0027 · Hussain Logistics</strong><span className="ts-small ts-muted">Faraz Hussain declined 25 Nov: &quot;Payment terms should be 50/50, not 40/30/30.&quot;</span></span><span className="ts-inline-actions"><Badge tone="danger">Declined</Badge>{!ro && <Button size="sm" onClick={() => toast.success('C-0027 copied to a new version.')}>Revise and resend</Button>}</span></li>
                <li className="ts-row"><span className="ts-cellstack"><strong>C-0024 · Tariq Motors</strong><span className="ts-small ts-muted">Voided by Ayesha on 18 Nov before signing: &quot;Wrong legal entity&quot;. Signing links stopped working. Kept for the record.</span></span><Badge>Voided</Badge></li>
                <li className="ts-row"><span className="ts-cellstack"><strong>C-0011 · Al Waha Dental Centre</strong><span className="ts-small ts-muted">Maintenance retainer ends 29 Dec. The notice deadline has passed, so it renews on 30 Dec for 12 months. AI drafted a renewal message for Sara to send.</span></span><span className="ts-inline-actions"><Badge tone="warning">Expiring in 28 days</Badge>{!ro && <Button size="sm" variant="ai" onClick={() => toast.success('Renewal draft opens for review.')}>Review AI renewal draft</Button>}</span></li>
              </Rows>
            </Card>
          </div>
          <aside className="ts-stack" aria-label="Reminders and renewal">
            <Card as="section">
              <CardHeader title="Signing reminders" level={3} action={!ro && !done ? <Button size="sm" onClick={() => toast.success('Reminder sent to Ayesha Khan in the app.')}>Send reminder now</Button> : undefined} />
              <Rows>
                {[
                  ['Reminder 1 to Dr. Sana · day 2 · 30 Nov 10:00', 'Read', 'good'], ['Reminder 2 to Dr. Sana · day 5 · 3 Dec 10:00', 'Not needed', 'muted'],
                  ['Dr. Sana signed · 1 Dec 09:40', 'Done', 'good'], ['Reminder to Ayesha · 2 Dec 09:00', done ? 'Cancelled' : 'Scheduled', done ? 'muted' : 'warn'],
                ].map(([w, s, t]) => <li key={w} className="ts-row ts-small"><span>{w}</span><span className={`ts-tone-${t}`}>{s}</span></li>)}
              </Rows>
              {!ro && <Field label="Remind unsigned signers"><Select defaultValue="2-5" options={[{ value: '2-5', label: 'After 2 and 5 days (default)' }, { value: 'custom', label: 'Custom days…' }, { value: 'off', label: 'Off' }]} /></Field>}
              <p className="ts-small ts-muted">Sent to the pending signer 2 and 5 days after sending; each reminder shows on the timeline. Never during quiet hours (21:00–08:00). Link expires 28 Dec if unsigned.</p>
            </Card>
            <Card as="section">
              <CardHeader title="Renewal" level={3} />
              <KeyValueList layout="stacked" items={[
                { label: 'Ends', value: '30 Nov 2027' }, { label: 'Renewal', value: 'Renews for 12 months unless either side gives notice' },
                { label: 'Notice deadline', value: '31 Oct 2027 (30 days)' }, { label: 'Price on renewal', value: 'Up to 10% increase allowed (clause 4.3)' },
              ]} />
              <div className="ts-checks">
                {[
                  ['1 Oct 2027 · 60 days before the end', 'Today item for Sara with an AI-drafted renewal message'],
                  ['31 Oct 2027 · 30 days before the end', 'Today item with an updated AI draft. Auto-renew notice goes to Dr. Sana (template says so)'],
                  ['23 Nov 2027 · 7 days before the end', 'Last Today item for Sara and Ayesha'],
                ].map(([w, d]) => <Checkbox key={w} defaultChecked disabled={ro} label={w} description={d} />)}
              </div>
            </Card>
            <Card as="section">
              <CardHeader title="Linked" level={3} />
              <Rows>
                <li className="ts-small"><a href="#/projects">Project: Social media retainer</a> · kickoff today 11:00</li>
                <li className="ts-small"><a href="#/invoices">Invoice schedule</a> · 12 × PKR 208,800, first INV-0150 due 15 Dec</li>
                <li className="ts-small"><a href="#/quotes">Quote Q-0081</a> · accepted 27 Nov</li>
              </Rows>
            </Card>
          </aside>
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Countersign C-0029?"
        description="You sign as Ayesha Khan, Owner of Coconut Studio. The final PDF is sealed with the audit certificate, sent to Dr. Sana Mir and Nadia Iqbal, and the 12 monthly invoices are scheduled."
        confirmLabel="Countersign"
        onConfirm={countersign}
      />
    </TeamShell>
  );
}

/* ------------------------------------------------------------------ clients */

type Client = { name: string; city: string; health: string; deals: string; dealsNote: string; out: string; outNote: string; outTone: 'bad' | 'warn' | 'calm'; last: string; lastWhen: string; owner: string; portal: string; past?: boolean };
const C = (name: string, city: string, health: string, deals: string, dealsNote: string, out: string, outNote: string, outTone: Client['outTone'], last: string, lastWhen: string, owner: string, portal: string, past?: boolean): Client =>
  ({ name, city, health, deals, dealsNote, out, outNote, outTone, last, lastWhen, owner, portal, past });
const CLIENTS: Client[] = [
  C('Al Noor Dental', 'Lahore · Healthcare', '42', 'PKR 3,100,000', '1 deal · Negotiation', 'PKR 240,000', 'Overdue 7 days', 'bad', 'Reminder sent (+7 days)', 'Yesterday 09:00', 'AK', '1 user'),
  C('Tariq Motors', 'Rawalpindi · Automotive', '45', '—', 'No open deals', 'PKR 0', 'Nothing due', 'calm', 'No activity for 60 days', '24 Nov', 'BA', 'Not invited'),
  C('Zaitoon Foods', 'Karachi · Food', '48', 'PKR 1,400,000', 'New lead today', 'PKR 370,000', 'Overdue 21 days', 'bad', 'Owner told at +14 days', 'Today 10:52', 'BA', '2 users'),
  C('Desert Rose Interiors', 'Dubai · Interiors', '58', 'AED 42,000', '1 deal · Qualified', 'AED 12,600', 'Due 4 Dec', 'warn', 'Discount approval pending', 'Yesterday 17:20', 'BA', '1 user'),
  C('Crescent Clinics', 'Islamabad · Healthcare', '66', 'PKR 960,000', '1 deal · quiet 9 days', 'PKR 208,800', 'Due 15 Dec', 'calm', 'Retainer contract signed by client', 'Today 09:40', 'SJ', '2 active, 1 invited'),
  C('Indus Textiles', 'Faisalabad · Textiles', '—', 'PKR 2,200,000', '1 deal · Qualified', 'PKR 0', 'Nothing billed', 'calm', 'Meeting booked Thu 15:00', '30 Nov', 'BA', '—'),
  C('Margalla Properties', 'Islamabad · Real estate', '—', 'PKR 1,850,000', '1 deal · Proposal sent', 'PKR 0', 'Nothing billed', 'calm', 'Quote v2 viewed 3 times', 'Today 11:31', 'AK', '—'),
  C('Shifa Physio', 'Rawalpindi · Healthcare', '—', 'PKR 650,000', '1 deal · New', 'PKR 0', 'Nothing billed', 'calm', 'Converted from Google ad lead', '29 Nov', 'SJ', '—'),
  C('Al Waha Dental Centre', 'Sharjah · Healthcare', '79', '—', 'No open deals', 'AED 8,400', 'Due 12 Dec', 'calm', 'Project update sent', '28 Nov', 'SJ', '1 user'),
  C('Bahria Homes Developers', 'Islamabad · Real estate', '88', 'PKR 420,000', '1 deal · Negotiation', 'PKR 0', 'All paid', 'calm', 'Invoice INV-0145 paid', '27 Nov', 'AK', '3 users'),
  C('Saffron Events', 'Lahore · Events', '—', '—', 'No open deals', 'PKR 0', 'All paid', 'calm', 'Last project closed', '14 Aug', 'BA', 'Access ended', true),
  C('Gandhara Travels', 'Peshawar · Travel', '—', '—', 'No open deals', 'PKR 0', 'All paid', 'calm', 'Retainer ended', '30 Jun', 'AK', 'Access ended', true),
];
const group = (c: Client) => (c.past ? 'past' : c.health === '—' ? 'prospects' : Number(c.health) >= 70 ? 'healthy' : Number(c.health) >= 50 ? 'watch' : 'risk');
const healthBadge = (c: Client): [string, Tone] => {
  const g = group(c);
  return g === 'past' ? ['Past', 'neutral'] : g === 'prospects' ? ['Prospect', 'neutral'] : g === 'healthy' ? ['Healthy', 'success'] : g === 'watch' ? ['Watch', 'warning'] : ['At risk', 'danger'];
};

function Clients() {
  const { role, viewOnly } = useTeam();
  const toast = useToast();
  const ro = viewOnly('clients') || role === 'member' || role === 'support';
  const noMoney = role === 'member' || role === 'support';
  const [f, setF] = useState('all');
  const [q, setQ] = useState('');
  const [overdue, setOverdue] = useState(false);
  const pick = (k: string) => setF(f === k && k !== 'all' ? 'all' : k);
  const base = role === 'member' ? CLIENTS.filter((c) => c.name === 'Crescent Clinics' || c.name === 'Zaitoon Foods') : CLIENTS;
  const totals: Record<string, number> = { all: 31, mine: 9, healthy: 15, watch: 5, risk: 3, overdue: 3, prospects: 6, past: 2 };
  const rows = base.filter((c) => {
    if (f === 'all' && c.past) return false;
    if (f === 'mine' && (c.owner !== 'AK' || c.past)) return false;
    if (f === 'overdue' && !c.outNote.startsWith('Overdue')) return false;
    if (!['all', 'mine', 'overdue'].includes(f) && group(c) !== f) return false;
    if (overdue && !c.outNote.startsWith('Overdue')) return false;
    const n = q.trim().toLowerCase();
    return n.length < 2 || `${c.name} ${c.city}`.toLowerCase().includes(n);
  });
  const segs = (own: string) => [['good', 15, 'Healthy'], ['warn', 5, 'Watch'], ['danger', 3, 'At risk']].map(([t, v, l]) => ({ tone: t as 'good', value: v as number, label: l as string, dim: t !== own }));

  return (
    <TeamShell active="clients">
      <div className="ts-page">
        <PageHeader
          title="Clients"
          description={role === 'member' ? 'Clients of your projects' : noMoney ? '31 accounts · 23 active clients · 6 prospects · 2 past' : '31 accounts · 23 active clients · 6 prospects · 2 past · PKR 2.31M outstanding across 14 invoices'}
          actions={ro ? undefined : <>
            <Button onClick={() => toast.success('Import clients from a CSV or Excel file.')}>Import</Button>
            <Button onClick={() => toast.success('Exported 31 accounts.')}>Export</Button>
            <Button variant="primary" leadingIcon={<Plus />} onClick={() => toast.success('Add client: company, contact and owner.')}>Add client</Button>
          </>}
        />
        {role === 'member' && <ReadOnlyNote>Only clients of your projects. No Outstanding column (no money access), no Import, Export or Add client.</ReadOnlyNote>}
        {role === 'support' && <ReadOnlyNote>All clients, without balances.</ReadOnlyNote>}
        {(role === 'finance' || role === 'viewer') && <ReadOnlyNote>View only.</ReadOnlyNote>}

        {role !== 'member' && (
          <div className="ts-kpis4" aria-label="Health overview, select a tile to filter the list">
            <KpiTile variant="compact" filter selected={f === 'healthy'} onClick={() => pick('healthy')} label="Healthy (70–100)" value="15" tone="good" delta="2" deltaVs="November" up good note="65% of active clients · paying on time" segments={segs('good')} />
            <KpiTile variant="compact" filter selected={f === 'watch'} onClick={() => pick('watch')} label="Watch (50–69)" value="5" tone="warn" note="22% of active clients · one thing slipping" segments={segs('warn')} />
            <KpiTile variant="compact" filter selected={f === 'risk'} onClick={() => pick('risk')} label="At risk (0–49)" value="3" tone="danger" delta="1" deltaVs="November" up good={false} note="Al Noor Dental, Zaitoon Foods, Tariq Motors" segments={segs('danger')} />
            <KpiTile variant="compact" filter selected={f === 'prospects'} onClick={() => pick('prospects')} label="Prospects" value="6" note="No signed work yet" segments={[{ value: 23, label: 'Active clients', dim: true }, { value: 6, label: 'Prospects', color: 'var(--cos-color-text-secondary)' }, { value: 2, label: 'Past clients', dim: true }]} />
          </div>
        )}

        {role !== 'member' && (
          <ViewTabs label="Saved views" value={f} onChange={setF} views={[
            { key: 'all', name: 'All', count: '31' }, { key: 'mine', name: 'Mine', count: '9' }, { key: 'healthy', name: 'Healthy', count: '15' }, { key: 'watch', name: 'Watch', count: '5' },
            { key: 'risk', name: 'At risk', count: '3' }, ...(noMoney ? [] : [{ key: 'overdue', name: 'Has overdue', count: '3' }]), { key: 'prospects', name: 'Prospects', count: '6' }, { key: 'past', name: 'Past clients', count: '2' },
          ]} />
        )}

        <DataTable<Client>
          label="Accounts"
          rows={rows}
          getRowId={(r) => r.name}
          pinFirstColumn
          toolbar={
            <div className="ts-toolbar">
              <div className="ts-toolbar__search"><SearchInput aria-label="Search clients" placeholder="Company, contact, phone or NTN" value={q} onValueChange={setQ} size="sm" /></div>
              {role !== 'member' && <Select aria-label="Owner" defaultValue="all" options={[{ value: 'all', label: 'Everyone' }, { value: 'AK', label: 'Ayesha Khan' }, { value: 'SJ', label: 'Sara Javed' }, { value: 'BA', label: 'Bilal Ahmed' }]} />}
              <Select aria-label="Type" defaultValue="both" options={[{ value: 'both', label: 'Clients and prospects' }, { value: 'clients', label: 'Clients only' }, { value: 'prospects', label: 'Prospects only' }, { value: 'past', label: 'Past clients' }]} />
              <Select aria-label="City or country" defaultValue="All" options={['All', 'Pakistan', 'UAE', 'Islamabad', 'Lahore', 'Karachi'].map((v) => ({ value: v, label: v }))} />
              {!noMoney && <Checkbox label="Has overdue" checked={overdue} onCheckedChange={(v) => setOverdue(!!v)} />}
            </div>
          }
          footer={<div className="ts-tfoot">Showing {rows.length} of {role === 'member' ? 2 : totals[f]} · sorted by health, lowest first · Health updates daily at 07:30 from payments, delivery, replies and tickets</div>}
          columns={[
            { key: 'name', header: 'Account', width: 240, cell: (r) => (
              <span className="ts-person"><Avatar name={r.name} kind="company" size={32} tone="blue" /><span className="ts-cellstack"><a className="ts-strong" href={r.name === 'Margalla Properties' ? '#/deals/mp' : r.name === 'Crescent Clinics' ? '#/contracts' : '#/clients'}>{r.name}</a><span className="ts-small ts-muted">{r.city}</span></span></span>
            ) },
            { key: 'health', header: 'Health', cell: (r) => { const [l, t] = healthBadge(r); return <span className="ts-nowrap">{r.health !== '—' && <strong className="cos-num">{r.health} </strong>}<Badge size="dense" tone={t}>{l}</Badge></span>; } },
            ...(role === 'member' ? [] : [{ key: 'deals', header: 'Open deals', cell: (r: Client) => <span className="ts-cellstack"><span className="cos-num">{r.deals}</span><span className="ts-small ts-muted">{r.dealsNote}</span></span> }]),
            ...(noMoney ? [] : [{ key: 'out', header: 'Outstanding', align: 'end' as const, cell: (r: Client) => <span className="ts-cellstack ts-end"><strong className="cos-num">{r.out}</strong><span className={`ts-small ts-tone-${r.outTone}`}>{r.outNote}</span></span> }]),
            { key: 'last', header: 'Last activity', cell: (r) => <span className="ts-cellstack"><span>{r.last}</span><span className="ts-small ts-muted">{r.lastWhen}</span></span> },
            { key: 'owner', header: 'Owner', cell: (r) => <Avatar name={OWNERS[r.owner]} size={28} tone="green" aria-label={OWNERS[r.owner]} /> },
            ...(role === 'member' ? [] : [{ key: 'portal', header: 'Portal', kind: 'muted' as const }]),
          ]}
        />
      </div>
    </TeamShell>
  );
}

export const SELL_ROUTES: TeamRoutes = {
  leads: ({ sub }) => <Leads sub={sub} />,
  deals: ({ sub }) => <Deals sub={sub} />,
  quotes: ({ sub }) => <Quotes sub={sub} />,
  contracts: () => <Contracts />,
  clients: () => <Clients />,
};
