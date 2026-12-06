'use client';
import { useEffect, useState } from 'react';
import { Flag, Pause, Play, Plus, Square } from 'lucide-react';
import {
  AISuggestion, Alert, Avatar, Badge, Button, Card, CardHeader, Checkbox, DataTable, EmptyState, Field, Input, KpiTile,
  PageHeader, Progress, SearchInput, SegmentedControl, Select, Tabs, TabsContent, TabsList, TabsTrigger, Textarea, useToast,
  type Role, type Tone,
} from '@coconutos/ui';
import type { TeamRoutes } from '../App';
import { ReadOnlyNote, TeamShell } from '../Shell';
import { useTeam } from '../store';

/* ------------------------------------------------------------------ */
/* Projects (design: ProjectsList, Project)                            */

type Health = 'good' | 'warn' | 'bad' | 'info' | 'neutral';
type Row = {
  id: string; status: string; name: string; client: string; t: Health; health: string; reason: string; prog: number; progressLabel: string;
  due: string; late: boolean; pmName: string; bud: number; budHours: string; value: string;
};
const p = (id: string, status: string, name: string, client: string, t: Health, health: string, reason: string, prog: number, progressLabel: string, due: string, late: boolean, pmName: string, bud: number, budHours: string, value: string): Row =>
  ({ id, status, name, client, t, health, reason, prog, progressLabel, due, late, pmName, bud, budHours, value });

const PROJECTS: Row[] = [
  p('crescent', 'In progress', 'Crescent Clinics website', 'Crescent Clinics', 'warn', 'At risk', 'Design milestone 2 days late', 42, '42%', '26 Dec 2026', true, 'Sara Javed', 58, '186 of 320 h', 'PKR 1,240,000'),
  p('zaitoon-app', 'In progress', 'Zaitoon Foods ordering app', 'Zaitoon Foods', 'bad', 'Off track', 'Scope change, 9 days behind', 35, '35%', '15 Jan 2027', true, 'Sara Javed', 71, '284 of 400 h', 'PKR 1,960,000'),
  p('desert-social', 'In progress', 'Desert Rose social retainer', 'Desert Rose Interiors', 'warn', 'At risk', 'Waiting on client 6 days', 50, 'Month 3 of 6', '28 Feb 2027', false, 'Sara Javed', 47, '68 of 144 h', 'AED 7,500 / month'),
  p('alnoor-app', 'In progress', 'Al Noor patient app', 'Al Noor Dental', 'good', 'On track', 'Build sprint 3 of 4', 68, '68%', '20 Dec 2026', false, 'Ayesha Khan', 61, '366 of 600 h', 'PKR 2,800,000'),
  p('packaging', 'In progress', 'Packaging design', 'Zaitoon Foods', 'good', 'On track', 'Concepts approved 27 Nov', 25, '25%', '18 Dec 2026', false, 'Sara Javed', 20, '12 of 60 h', 'PKR 540,000'),
  p('coconut-site', 'In progress', 'Coconut Studio website refresh', 'Internal · non-billable', 'good', 'On track', 'Launch checklist next', 80, '80%', '11 Dec 2026', false, 'Sara Javed', 70, '42 of 60 h', 'Internal'),
  p('crescent-social', 'Setting up', 'Social media retainer', 'Crescent Clinics', 'info', 'Setting up', 'Set-up checklist 3 of 8 done', 0, '0%', 'Starts 7 Dec', false, 'Sara Javed', 0, '0 of 288 h', 'PKR 180,000 / month'),
  p('alnoor-brand', 'On hold', 'Clinic branding', 'Al Noor Dental', 'neutral', 'On hold', 'Paused by client until 15 Jan', 30, '30%', 'Paused', false, 'Sara Javed', 28, '22 of 80 h', 'PKR 380,000'),
  p('menu', 'Completed', 'Menu redesign', 'Zaitoon Foods', 'good', 'Completed', 'Closed 30 Oct · read only', 100, '100%', '30 Oct 2026', false, 'Sara Javed', 96, '77 of 80 h', 'PKR 320,000'),
  p('brand-guide', 'Completed', 'Brand guidelines', 'Crescent Clinics', 'good', 'Completed', 'Closed 14 Oct · read only', 100, '100%', '14 Oct 2026', false, 'Sara Javed', 88, '53 of 60 h', 'PKR 260,000'),
];

const HEALTH_TONE: Record<Health, Tone> = { good: 'success', warn: 'warning', bad: 'danger', info: 'info', neutral: 'neutral' };
/** Projects Hamza (Member) has tasks on, from My work's project filter. */
const MEMBER_PROJECTS = ['crescent', 'alnoor-app', 'zaitoon-app', 'desert-social'];
/** Bilal's (Sales) own clients, from his Today. */
const SALES_CLIENTS = ['Zaitoon Foods', 'Desert Rose Interiors'];

/** Who sees budget and value (design: Project, "Owner view" note). Sales, Member, Support: progress only. */
const seesMoney = (role: Role) => role === 'owner' || role === 'admin' || role === 'manager' || role === 'viewer';
/** Margin: Owner and Admin only. */
const seesMargin = (role: Role) => role === 'owner' || role === 'admin';

type HealthFilter = 'all' | 'track' | 'at' | 'off' | 'risk';
const keep = (h: HealthFilter) => (r: Row) =>
  h === 'all' ? true : h === 'risk' ? r.health === 'At risk' || r.t === 'bad' : h === 'track' ? r.health === 'On track' : h === 'at' ? r.health === 'At risk' : r.t === 'bad';

function ProjectsList() {
  const { role, viewOnly, go } = useTeam();
  const toast = useToast();
  const [health, setHealth] = useState<HealthFilter>('all');
  const [view, setView] = useState<'table' | 'cards'>('table');
  const [q, setQ] = useState('');
  const [pm, setPm] = useState('Anyone');
  const [client, setClient] = useState('All');
  const [due, setDue] = useState('Any time');

  const member = role === 'member';
  const scoped = PROJECTS.filter((r) => (member ? MEMBER_PROJECTS.includes(r.id) : role === 'sales' ? SALES_CLIENTS.includes(r.client) : true));
  const readOnly = viewOnly('projects') || role === 'sales' || role === 'support';
  const canCreate = !readOnly && !member;
  const money = seesMoney(role);

  const rows = scoped
    .filter(keep(health))
    .filter((r) => !q || `${r.name} ${r.client}`.toLowerCase().includes(q.toLowerCase()))
    .filter((r) => pm === 'Anyone' || r.pmName === pm)
    .filter((r) => client === 'All' || r.client === client)
    .filter((r) => due === 'Any time' || (due === 'Overdue' ? r.late : /Dec 2026/.test(r.due)));

  const active = scoped.filter((r) => r.status === 'In progress');
  const count = (h: HealthFilter) => active.filter(keep(h)).length;
  const segs = (own: '' | 'good' | 'warn' | 'danger') =>
    ([['good', count('track'), 'On track'], ['warn', count('at'), 'At risk'], ['danger', count('off'), 'Off track']] as const).map(([tone, value, label]) => ({ tone, value, label, dim: !!own && own !== tone }));
  const toggle = (k: HealthFilter) => setHealth(health === k ? 'all' : k);

  const subtitle = member
    ? `Projects you have tasks on · ${scoped.length} projects`
    : role === 'sales'
      ? `Your clients' projects · ${scoped.length} projects`
      : role === 'manager'
        ? 'Projects you manage and projects your Design team works on · 10 of 14 in the workspace'
        : readOnly
          ? `${scoped.length} projects`
          : `All projects in the workspace · ${scoped.length} shown`;

  const clear = () => { setHealth('all'); setQ(''); setPm('Anyone'); setClient('All'); setDue('Any time'); };
  const groups = ['In progress', 'Setting up', 'On hold', 'Completed']
    .map((s) => ({ name: s, rows: rows.filter((r) => r.status === s) }))
    .filter((g) => g.rows.length);
  const open = (r: Row) => (r.id === 'crescent' ? go('/projects/crescent') : toast.success(`${r.name} opens in the next pass. Try Crescent Clinics website.`));

  return (
    <TeamShell active="projects">
      <PageHeader
        title="Projects"
        description={subtitle}
        actions={
          <>
            <SegmentedControl aria-label="View" value={view} onValueChange={(v) => setView(v as 'table' | 'cards')} options={[{ value: 'table', label: 'Table' }, { value: 'cards', label: 'Cards' }]} />
            {canCreate && <Button onClick={() => toast.success('Export started: projects.csv')}>Export</Button>}
            {canCreate && <Button variant="primary" leadingIcon={<Plus />} onClick={() => toast.success('New project: from a template or from scratch.')}>New project</Button>}
          </>
        }
      />
      {readOnly && (
        <ReadOnlyNote>
          {role === 'sales' ? "Read only. You see your own clients' projects, with no create or export." : 'Read only. Same list, no create or export.'}
        </ReadOnlyNote>
      )}
      {member && <ReadOnlyNote>Only your projects. Budget and value are not shown for your role.</ReadOnlyNote>}

      <div className="td-tiles" role="group" aria-label="Project health, select a tile to filter">
        <KpiTile variant="compact" label="Active projects" value={String(active.length)} note={member || role === 'sales' ? undefined : 'Plus 1 setting up, 1 on hold'} segments={segs('')} />
        <KpiTile variant="compact" label="On track" value={String(count('track'))} tone="good" note={member || role === 'sales' ? undefined : 'Workspace: 7 on track'} segments={segs('good')} filter selected={health === 'track'} onClick={() => toggle('track')} />
        <KpiTile variant="compact" label="At risk" value={String(count('at'))} tone="warn" note={member || role === 'sales' ? undefined : 'Crescent website, Desert Rose social'} segments={segs('warn')} filter selected={health === 'at'} onClick={() => toggle('at')} />
        <KpiTile variant="compact" label="Off track" value={String(count('off'))} tone="danger" note="Zaitoon ordering app · scope change" segments={segs('danger')} filter selected={health === 'off'} onClick={() => toggle('off')} />
        {!member && role !== 'sales' && <KpiTile variant="compact" label="Due this month" value="4" note="Next: Coconut site, 11 Dec" />}
      </div>

      <div className="td-filters" aria-label="Filters" role="group">
        <div className="td-filters__search">
          <SearchInput aria-label="Search projects or clients" placeholder="Search projects or clients" value={q} onValueChange={setQ} />
        </div>
        {!member && (
          <Select aria-label="PM" value={pm} onValueChange={setPm} options={['Anyone', 'Sara Javed', 'Ayesha Khan'].map((v) => ({ value: v, label: v === 'Anyone' ? 'PM: Anyone' : `PM: ${v}` }))} />
        )}
        <Select aria-label="Client" value={client} onValueChange={setClient} options={['All', 'Crescent Clinics', 'Zaitoon Foods', 'Al Noor Dental', 'Desert Rose Interiors'].map((v) => ({ value: v, label: `Client: ${v}` }))} />
        <Select aria-label="Due" value={due} onValueChange={setDue} options={['Any time', 'This month', 'Overdue'].map((v) => ({ value: v, label: `Due: ${v}` }))} />
        {health !== 'all' && (
          <button type="button" className="td-chip" onClick={() => setHealth('all')} aria-label="Remove health filter">
            Health: {{ track: 'On track', at: 'At risk', off: 'Off track', risk: 'At risk or off track', all: '' }[health]} ×
          </button>
        )}
        <span className="td-muted td-small">{rows.length} of {scoped.length} projects</span>
      </div>

      {groups.length === 0 ? (
        <Card>
          <EmptyState title="No projects match these filters" actions={<Button onClick={clear}>Clear filters</Button>}>
            Try another health, PM or client.
          </EmptyState>
        </Card>
      ) : view === 'table' ? (
        <div className="td-stack">
          {groups.map((g) => (
            <section key={g.name} className="td-stack">
              <h2 className="td-group">{g.name} <span>{g.rows.length} {g.rows.length === 1 ? 'project' : 'projects'}</span></h2>
              <DataTable<Row>
                label={`${g.name} projects`}
                rows={g.rows}
                getRowId={(r) => r.id}
                pinFirstColumn
                onRowClick={open}
                columns={[
                  { key: 'name', header: 'Project · client', cell: (r) => <span className="td-two"><strong>{r.name}</strong><span>{r.client}</span></span> },
                  { key: 'health', header: 'Health', cell: (r) => <span className="td-two"><Badge size="dense" tone={HEALTH_TONE[r.t]}>{r.health}</Badge><span>{r.reason}</span></span> },
                  { key: 'prog', header: 'Progress', width: 150, cell: (r) => <Progress value={r.prog} valueText={r.progressLabel} warnAt={null} aria-label={`${r.progressLabel} done`} /> },
                  { key: 'due', header: 'Due ↑', cell: (r) => <span className={r.late ? 'td-late' : undefined}>{r.due}</span> },
                  { key: 'pm', header: 'Project manager', cell: (r) => <span className="td-person"><Avatar name={r.pmName} size={24} />{r.pmName}</span> },
                  ...(money
                    ? [
                        { key: 'bud', header: 'Budget (hours)', align: 'end' as const, cell: (r: Row) => <span className="td-two td-end"><strong className={r.bud >= 70 ? 'td-warn' : undefined}>{r.bud}%</strong><span>{r.budHours}</span></span> },
                        { key: 'value', header: 'Value', kind: 'number' as const, cell: (r: Row) => r.value },
                      ]
                    : []),
                ]}
              />
            </section>
          ))}
        </div>
      ) : (
        <div className="td-stack">
          {groups.map((g) => (
            <section key={g.name} className="td-stack">
              <h2 className="td-group">{g.name} <span>· {g.rows.length} {g.rows.length === 1 ? 'project' : 'projects'}</span></h2>
              <div className="td-cards">
                {g.rows.map((r) => (
                  <button key={r.id} type="button" className="td-pcard" onClick={() => open(r)}>
                    <span className="td-pcard__top"><strong>{r.name}</strong><Badge size="dense" tone={HEALTH_TONE[r.t]}>{r.health}</Badge></span>
                    <span className="td-muted">{r.client}</span>
                    <span className="td-muted">{r.reason}</span>
                    <Progress value={r.prog} valueText={r.progressLabel} warnAt={null} aria-label={`${r.progressLabel} done`} />
                    <span className="td-pcard__foot"><span className={r.late ? 'td-late' : undefined}>Due {r.due}</span><span>PM {r.pmName}</span>{money && <span>Budget {r.bud}%</span>}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </TeamShell>
  );
}

const MILESTONES = [
  { name: 'Discovery and sitemap', status: 'Done · invoiced and paid', detail: 'Approved by Dr. Sana Mir on 12 Nov · deposit invoice INV-0124 paid', t: 'done' },
  { name: 'Design: 9 page templates', status: 'Due 28 Nov · 2 days late', detail: 'Home and Services v2 waiting for client approval · 7 of 9 templates done', t: 'late' },
  { name: 'Build and content', status: 'Due 19 Dec', detail: '14 tasks · starts when design is approved · invoice of 30% on completion', t: 'next' },
  { name: 'Launch and handover', status: 'Due 26 Dec', detail: 'Go-live checklist, training, final invoice of 30%', t: 'next' },
] as const;

const RISKS: Array<{ l: string; tone: Tone; title: string; detail: string; action: string }> = [
  { l: 'High', tone: 'danger', title: 'Design milestone 2 days late', detail: 'Home and Services v2 waiting for client approval since 28 Nov · auto', action: 'Send a reminder to Dr. Sana' },
  { l: 'High', tone: 'danger', title: '2 tasks flagged blocked on the client', detail: 'Doctor photos (since 29 Nov) · registrar login for the domain · auto', action: 'Open blocked tasks' },
  { l: 'Medium', tone: 'warning', title: 'Hours ahead of progress', detail: '58% of 320 h used at 42% done · forecast 410 h at this pace · auto', action: 'Open project time' },
  { l: 'Low', tone: 'neutral', title: 'Hamza over capacity this week', detail: '46 of 40 h planned · added by Sara Javed, 30 Nov', action: 'Open workload' },
];

/** Task board columns, from the design's task drawer background (* = flagged blocked). */
const BOARD = [
  { name: 'To do', cards: ['Point domain to new site*', 'Contact page v2', 'Set up staging site'] },
  { name: 'In progress', cards: ['Doctor photos on profiles*', 'Services page v3', 'Appointment form API'] },
  { name: 'In review', cards: ['Home page v2 polish'] },
  { name: 'Done', cards: ['Sitemap and page list'] },
];

function ProjectPage() {
  const { role, viewOnly, get, can } = useTeam();
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const cr = get<'open' | 'approved' | 'declined'>('cr.urdu', 'open');
  const mockups = get<'open' | 'review' | 'done'>('task.mockups', 'open');
  const readOnly = viewOnly('projects') || role === 'sales' || role === 'support';
  const manages = role === 'owner' || role === 'admin' || role === 'manager';
  const money = seesMoney(role);
  const margin = seesMargin(role);
  const crBadge = cr === 'approved' ? <Badge tone="success">Approved by client</Badge> : cr === 'declined' ? <Badge tone="danger">Declined by client</Badge> : <Badge tone="warning">Waiting for client</Badge>;
  const openTask = can('my-work') !== false;

  return (
    <TeamShell active="projects">
      <nav aria-label="Breadcrumb" className="td-crumbs"><a href="#/projects">Projects</a> / Crescent Clinics</nav>
      <PageHeader
        title="Crescent Clinics website"
        eyebrow={<Badge tone="warning">At risk · 2 days late</Badge>}
        description="Active · 3 Nov – 26 Dec 2026 · project manager Sara Javed · team Sara, Hamza, Usman · client sees milestones, files and updates"
        actions={
          manages ? (
            <>
              <Button onClick={() => toast.success('Client update drafted from the AI summary. Check it before sending.')}>Share update</Button>
              <Button onClick={() => toast.success('Request approval: choose a file and who approves.')}>Request approval</Button>
              <Button variant="primary" leadingIcon={<Plus />} onClick={() => toast.success('New task in Design: 9 page templates.')}>Task</Button>
            </>
          ) : undefined
        }
      />
      <p className="td-muted td-small">
        Health &quot;At risk&quot; because the Design milestone is forecast to slip 2 working days. Off track if it slips more than 5 days or hours pass 100% of plan.
      </p>
      {readOnly && <ReadOnlyNote>Read only for your role. {money ? 'Costs and margins stay hidden.' : 'You see progress only.'}</ReadOnlyNote>}

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList aria-label="Project sections">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tasks" count={38}>Tasks</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
          {money && <TabsTrigger value="time">Time</TabsTrigger>}
          <TabsTrigger value="changes" count={cr === 'open' ? 1 : undefined}>Changes</TabsTrigger>
          {money && <TabsTrigger value="invoices">Invoices</TabsTrigger>}
          <TabsTrigger value="activity">Activity</TabsTrigger>
          {manages && <TabsTrigger value="settings">Settings</TabsTrigger>}
        </TabsList>

        <TabsContent value="overview">
          <div className="td-stack td-mt">
            <div className="td-tiles" aria-label="Project overview">
              <KpiTile variant="compact" label="Progress" value="42%" note="Design milestone 2 days late" tone="warn" noteTone progress={42} progressText="42% of tasks done" />
              {money && <KpiTile variant="compact" label="Hours" value="186 of 320" note="58% of the plan used at 42% done" progress={58} progressText="58% of planned hours used" />}
              {money && <KpiTile variant="compact" label="Contract value" value="PKR 1.24M" note="PKR 496,000 invoiced and paid" progress={40} progressText="40% invoiced and paid" />}
              {margin && <KpiTile variant="compact" label="Margin so far" value="31%" tone="warn" note="Below the 40% target" noteTone progress={31} progressText="31% margin, target 40%" />}
            </div>

            <AISuggestion
              eyebrow="AI summary · updated today 07:00 from tasks, time and comments"
              actions={
                <>
                  <Button size="sm" variant="ai" onClick={() => toast.success('Summary refreshed.')}>Refresh</Button>
                  {manages && <Button size="sm" variant="ghost" onClick={() => toast.success('Client update started from this summary.')}>Start a client update from this</Button>}
                </>
              }
            >
              Design is 2 days late: 7 of 9 templates are done, and Home and Services v2 have waited for Dr. Sana&apos;s approval since 28 Nov. Hours are running ahead of progress (58% used at 42% done), mostly from 3 revision rounds on the Home page. Two tasks are flagged blocked on the client: doctor photos and the domain registrar login. If design is approved by 4 Dec, Build can still finish by 19 Dec.
              <span className="td-muted td-block td-small">Internal only. The AI never sends anything; a person reviews and sends any client update.</span>
            </AISuggestion>

            <div className="td-cols">
              <div className="td-stack">
                <Card variant="panel">
                  <CardHeader title="Milestones" />
                  <ol className="td-ms">
                    {MILESTONES.map((m) => (
                      <li key={m.name} className={`td-ms__item td-ms__item--${m.t}`}>
                        <span className="td-ms__dot" aria-hidden="true" />
                        <div>
                          <div className="td-ms__head"><strong>{m.name}</strong><span>{m.status}</span></div>
                          <p>{m.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </Card>
                <Card variant="panel">
                  <CardHeader title="Open risks" count={4} countTone="warning" action={!readOnly ? <Button size="sm" onClick={() => toast.success('Add a risk: title, level and what to do.')}>+ Add risk</Button> : undefined} />
                  <ul className="td-list">
                    {RISKS.map((r) => (
                      <li key={r.title}>
                        <Badge size="dense" tone={r.tone}>{r.l}</Badge>
                        <div className="td-two td-grow"><strong>{r.title}</strong><span>{r.detail}</span></div>
                        {r.action === 'Open workload' && can('workload') !== false ? (
                          <a href="#/workload" className="td-small">{r.action}</a>
                        ) : r.action === 'Open blocked tasks' ? (
                          <button type="button" className="td-link td-small" onClick={() => setTab('tasks')}>{r.action}</button>
                        ) : !readOnly && r.action !== 'Open workload' ? (
                          <button type="button" className="td-link td-small" onClick={() => toast.success(r.action === 'Send a reminder to Dr. Sana' ? 'Reminder sent to Dr. Sana Mir on WhatsApp.' : 'Project time opens in the next pass.')}>{r.action}</button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <p className="td-muted td-small">Late milestones, blocked tasks, hours over plan and waiting change requests are added automatically; anyone on the team can add one by hand. Resolved risks move to Activity.</p>
                </Card>
              </div>
              <div className="td-stack">
                <Card variant="panel">
                  <CardHeader title="Change request" />
                  <div className="td-two"><strong>Add an Urdu version of 6 pages</strong><span>+PKR 180,000 · +6 working days · sent to the client 28 Nov</span></div>
                  <div className="td-mt">{crBadge}</div>
                </Card>
                <Card variant="panel">
                  <CardHeader title="Team" />
                  <ul className="td-list">
                    {[['Sara Javed', 'project manager', '48 h'], ['Hamza Ali', 'designer', '96 h · over capacity'], ['Usman Tariq', 'developer', '42 h']].map(([n, r, h]) => (
                      <li key={n}><Avatar name={n} size={28} /><div className="td-two"><strong>{n} · {r}</strong><span className={h.includes('over') ? 'td-danger' : undefined}>{h}</span></div></li>
                    ))}
                  </ul>
                </Card>
                <Card variant="panel">
                  <CardHeader title="Recent activity" action={<button type="button" className="td-link td-small" onClick={() => setTab('activity')}>Open Activity tab</button>} />
                  <ul className="td-feed">
                    {mockups !== 'open' && <li>Hamza {mockups === 'review' ? 'sent Final homepage mockups to Sara for review' : 'had Final homepage mockups approved by Sara'} · just now</li>}
                    <li>Dr. Sana Mir commented on Home page v2: &quot;Can the booking button be bigger on phones?&quot; · 2 h ago</li>
                    <li>Hamza uploaded Services page v2 · yesterday</li>
                    <li>System sent the design approval reminder to the client · yesterday</li>
                  </ul>
                </Card>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="tasks">
          <div className="td-board td-mt">
            {BOARD.map((col) => (
              <section key={col.name} className="td-board__col" aria-label={col.name}>
                <h3>{col.name} <span>{col.cards.length}</span></h3>
                {col.cards.map((n) => {
                  const flag = n.endsWith('*');
                  const name = flag ? n.slice(0, -1) : n;
                  return name === 'Services page v3' && openTask ? (
                    <a key={n} href="#/my-work/TSK-0214" className="td-card">{name}</a>
                  ) : (
                    <div key={n} className={flag ? 'td-card td-card--flag' : 'td-card'}>
                      {name}{flag && <span className="td-flag"><Flag aria-hidden="true" /> Blocked</span>}
                    </div>
                  );
                })}
              </section>
            ))}
          </div>
          <p className="td-muted td-small">{openTask ? 'Open "Services page v3" to see a task.' : 'Tasks are read only for your role.'}</p>
        </TabsContent>

        {(['files', 'time', 'invoices', 'activity', 'settings'] as const).map((t) => (
          <TabsContent key={t} value={t}>
            <Card className="td-mt"><EmptyState title="Comes in the next pass">This tab is in the design and joins the prototype in the second pass.</EmptyState></Card>
          </TabsContent>
        ))}
        <TabsContent value="changes">
          <Card variant="panel" className="td-mt">
            <CardHeader title="Change requests" count={cr === 'open' ? 1 : 0} />
            <div className="td-two"><strong>Add an Urdu version of 6 pages</strong><span>+PKR 180,000 · +6 working days · sent to the client 28 Nov</span></div>
            <div className="td-mt">{crBadge}</div>
            {cr === 'open' && <p className="td-muted td-small">Dr. Sana decides in the client portal. Urdu layouts stay blocked until then.</p>}
          </Card>
        </TabsContent>
      </Tabs>
    </TeamShell>
  );
}

function Projects({ sub }: { sub: string[] }) {
  return sub[0] ? <ProjectPage /> : <ProjectsList />;
}

/* ------------------------------------------------------------------ */
/* My work (design: MyWork, TaskDrawer)                                */

type TaskStatus = 'To do' | 'In progress' | 'In review' | 'Changes requested' | 'Done';
type Task = { id: string; g: string; title: string; project: string; status: TaskStatus; due: string; late?: boolean; hrs: string; note?: string; noteTone?: 'warn' | 'info' | 'danger' | 'muted'; blocked?: boolean; running?: boolean };

const TASKS: Task[] = [
  { id: 'mockups', g: 'Overdue', title: 'Final homepage mockups (Design milestone)', project: 'Crescent Clinics website', status: 'In progress', due: '28 Nov · 3 days late', late: true, hrs: '10.5 of 12 h' },
  { id: 'icons', g: 'Overdue', title: 'Icon set for the patient app', project: 'Al Noor patient app', status: 'Changes requested', due: '30 Nov · 1 day late', late: true, hrs: '5 of 6 h', note: 'Sara: make the tooth icon simpler, 2 px stroke like the rest', noteTone: 'warn' },
  { id: 'hero', g: 'Today', title: 'Homepage hero options', project: 'Crescent Clinics website', status: 'In progress', due: 'Today 17:00', hrs: '2.7 of 4 h', running: true },
  { id: 'about', g: 'Today', title: 'Update the About page after client feedback', project: 'Crescent Clinics website', status: 'To do', due: 'Today', hrs: '0 of 2 h', note: 'Dr. Sana Mir asked for changes on About page v2 in the portal', noteTone: 'info' },
  { id: 'screens', g: 'Today', title: 'Export app store screenshots', project: 'Al Noor patient app', status: 'To do', due: 'Today', hrs: '0 of 1.5 h' },
  { id: 'urdu', g: 'This week', title: 'Urdu layouts for 6 pages', project: 'Crescent Clinics website', status: 'To do', blocked: true, due: 'Fri 4 Dec', hrs: '0 of 10 h', note: 'Blocked: waiting for the client to approve the change request "Urdu version of 6 pages"', noteTone: 'danger' },
  { id: 'grid', g: 'This week', title: 'December Instagram grid', project: 'Desert Rose social retainer', status: 'In review', due: 'Thu 3 Dec', hrs: '5 of 5 h', note: 'Sent to Sara for review on 30 Nov', noteTone: 'muted' },
  { id: 'menu', g: 'This week', title: 'Menu screens v3', project: 'Zaitoon Foods ordering app', status: 'To do', due: 'Fri 4 Dec', hrs: '0 of 8 h' },
  { id: 'style', g: 'Later', title: 'Style guide v2', project: 'Crescent Clinics website', status: 'To do', due: '10 Dec', hrs: '0 of 6 h' },
  { id: 'illus', g: 'Later', title: 'Onboarding illustrations', project: 'Al Noor patient app', status: 'To do', due: '14 Dec', hrs: '0 of 8 h' },
  { id: 'figma', g: 'No date', title: 'Tidy the shared Figma library', project: 'Internal · Design team', status: 'To do', due: 'No date', hrs: '0 of 3 h' },
];
const STATUS_TONE: Record<TaskStatus, Tone> = { 'In progress': 'info', 'To do': 'neutral', 'In review': 'neutral', 'Changes requested': 'warning', Done: 'success' };
const START = 1 * 3600 + 12 * 60 + 40; // 01:12:40, the design's running timer

const hms = (s: number) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');

/** Live timer value; ticks while kv 'timer' is 'running' (the default, as in the design). */
function useTimer() {
  const { get, put } = useTeam();
  const state = get<'running' | 'paused' | 'saved'>('timer', 'running');
  const [secs, setSecs] = useState(START);
  useEffect(() => {
    if (state !== 'running') return;
    const id = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [state]);
  return { state, secs, set: (v: 'running' | 'paused' | 'saved') => put('timer', v), restart: () => setSecs(0) };
}

function MyWorkList() {
  const { role, get, put } = useTeam();
  const toast = useToast();
  const timer = useTimer();
  const [project, setProject] = useState('All my projects');
  const [view, setView] = useState('list');
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const mockups = get<'open' | 'review' | 'done'>('task.mockups', 'open');

  const statusOf = (t: Task): TaskStatus =>
    t.id === 'mockups' ? (mockups === 'review' ? 'In review' : mockups === 'done' ? 'Done' : t.status) : submitted[t.id] ? 'In review' : t.status;
  const tick = (t: Task) => {
    if (t.id === 'mockups') put('task.mockups', 'review');
    else setSubmitted((s) => ({ ...s, [t.id]: true }));
    toast.success(`Sent "${t.title}" to Sara Javed for review.`);
  };

  const shown = TASKS.filter((t) => project === 'All my projects' || t.project === project);
  const groups = [['Overdue', 'danger'], ['Today', ''], ['This week', ''], ['Later', ''], ['No date', 'muted']] as const;
  const running = timer.state === 'running';

  return (
    <TeamShell active="my-work">
      <PageHeader
        title="My work"
        description="Hamza Ali · Designer, Design team · 12 open tasks in 4 projects"
        actions={
          <>
            <Select aria-label="Project" value={project} onValueChange={setProject} options={['All my projects', 'Crescent Clinics website', 'Al Noor patient app', 'Zaitoon Foods ordering app', 'Desert Rose social retainer'].map((v) => ({ value: v, label: v }))} />
            <SegmentedControl aria-label="View" value={view} onValueChange={(v) => { if (v === 'calendar') toast.success('Calendar view comes in the next pass.'); else setView(v); }} options={[{ value: 'list', label: 'List' }, { value: 'calendar', label: 'Calendar' }]} />
            <Button leadingIcon={<Plus />} onClick={() => toast.success('New sub-task under one of your tasks.')}>Sub-task</Button>
          </>
        }
      />
      {role !== 'member' && (
        <Alert tone="info" title="Example list">The design shows My work for Hamza Ali (Member). Your own list has the same layout.</Alert>
      )}

      <div className="td-cols td-cols--even">
        <Card variant="panel" className={running ? 'td-timer td-timer--on' : 'td-timer'}>
          <CardHeader title={timer.state === 'saved' ? 'Timer saved' : running ? 'Timer running' : 'Timer paused'} />
          <div className="td-two"><strong>Homepage hero options</strong><span>Crescent Clinics website · started 09:08</span></div>
          <div className="td-timer__time cos-num">{timer.state === 'saved' ? '00:00:00' : hms(timer.secs)}</div>
          {timer.state === 'saved' ? (
            <div className="td-row">
              <span className="td-muted td-small">Saved to Homepage hero options as billable time.</span>
              <Button size="sm" leadingIcon={<Play />} onClick={() => { timer.restart(); timer.set('running'); }}>Start again</Button>
            </div>
          ) : (
            <div className="td-row">
              <Button size="sm" leadingIcon={running ? <Pause /> : <Play />} onClick={() => timer.set(running ? 'paused' : 'running')}>{running ? 'Pause' : 'Resume'}</Button>
              <Button size="sm" variant="primary" leadingIcon={<Square />} onClick={() => { timer.set('saved'); toast.success(`Saved ${hms(timer.secs)} to Homepage hero options.`); }}>Stop and save</Button>
            </div>
          )}
        </Card>
        <Card variant="panel">
          <CardHeader title="This week" />
          <Progress value={115} label="Planned" valueText="46 h of 40 h · over capacity" aria-label="46 of 40 hours planned, 115%" />
          <p className="td-two td-mt"><strong>Logged so far</strong><span>21 h 10 min · today 3 h 20 min</span></p>
          <p className="td-muted td-small">Sara can see this and has been told. Ask her before taking on more.</p>
        </Card>
      </div>

      <p className="td-muted td-small">Review is on in your projects: ticking a task sends it to Sara Javed for review. It moves to Done when she approves.</p>

      {groups.map(([label, tone]) => {
        const items = shown.filter((t) => t.g === label);
        if (!items.length) return null;
        const hours = items.reduce((s, t) => s + parseFloat(t.hrs.split(' of ')[1]), 0);
        return (
          <section key={label} aria-label={label} className="td-stack">
            <h2 className={tone ? `td-group td-group--${tone}` : 'td-group'}>{label} <span>· {items.length} {items.length === 1 ? 'task' : 'tasks'} · {hours} h estimated</span></h2>
            <Card variant="flush">
              <ul className="td-tasks">
                {items.map((t) => {
                  const st = statusOf(t);
                  const review = st === 'In review' || st === 'Done';
                  const isRunning = !!t.running && running;
                  const canStart = !isRunning && !t.blocked && !review;
                  return (
                    <li key={t.id} className={isRunning ? 'td-task td-task--running' : 'td-task'}>
                      <button
                        type="button"
                        className={review ? 'td-check td-check--on' : 'td-check'}
                        aria-label={review ? 'Waiting for review' : `Submit ${t.title} for review`}
                        disabled={review || t.blocked}
                        onClick={() => tick(t)}
                      >{review ? '✓' : ''}</button>
                      <div className="td-task__body">
                        {t.id === 'mockups'
                          ? <a href="#/my-work/mockups" className="td-task__title">{t.title}</a>
                          : <button type="button" className="td-task__title td-link" onClick={() => toast.success('This task opens in the next pass. Try Final homepage mockups.')}>{t.title}</button>}
                        <span className="td-muted td-small">{t.project}</span>
                        {t.note && <span className={`td-small td-tone--${t.noteTone}`}>{t.note}</span>}
                      </div>
                      <div className="td-task__meta">
                        <Badge size="dense" tone={STATUS_TONE[st]}>{st}</Badge>
                        {t.blocked && <Badge size="dense" tone="danger" icon={<Flag />} aria-label="Flagged as blocked">Blocked</Badge>}
                        <span className={t.late ? 'td-late td-small' : 'td-muted td-small'}>{t.due}</span>
                        <span className="td-muted td-small cos-num">{t.hrs}</span>
                        {isRunning && <span className="td-run td-small cos-num">● {hms(timer.secs)}</span>}
                        {canStart && <Button size="xs" variant="ghost" leadingIcon={<Play />} aria-label={`Start timer on ${t.title}`} onClick={() => toast.success(`Timer moved to "${t.title}". The hero options time was saved.`)}>Start timer</Button>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </section>
        );
      })}
    </TeamShell>
  );
}

type Detail = {
  code: string; title: string; project: string; assignee: string; start: string; due: string; estimate: string;
  logged: string; loggedPct: number; description?: string; checks: string[]; checksDone: number;
  deps?: { waits: string; waitsNote: string; blocks: string; blocksNote: string };
  entries: Array<{ d: string; n: string; h: string }>; files: Array<{ ext: string; n: string; m: string }>;
  comments: Array<{ who: string; when: string; at?: string; t: string }>; kv?: string;
};

const DETAILS: Record<string, Detail> = {
  'TSK-0214': {
    code: 'TSK-0214 · Crescent Clinics website · Design: 9 page templates', title: 'Services page v3', project: 'Crescent Clinics website',
    assignee: 'Hamza Ali', start: '30 Nov 2026', due: '3 Dec 2026', estimate: '8 h', logged: '5 h 22 min of 8 h', loggedPct: 67,
    description: "Third round on the Services page after Dr. Sana's comments on v2: group the 14 services into 4 specialties, show prices from the 2026 rate card, and keep the Book button fixed at the bottom on phones.",
    checks: ['Group 14 services into 4 specialties', 'Add prices from 2026 rate card', 'Sticky Book button on phones', 'Urdu-ready text boxes (if change request is approved)', 'Export for client review'], checksDone: 3,
    deps: { waits: 'Services copy from client', waitsNote: 'Done 27 Nov', blocks: 'Build: Services page', blocksNote: '· Usman · Starts when this is Done' },
    entries: [
      { d: '30 Nov', n: 'Hamza · layout options for specialties', h: '2 h 10 m' },
      { d: '1 Dec', n: 'Hamza · prices and specialty groups', h: '2 h 00 m' },
      { d: 'Today', n: 'Hamza · sticky button on phones', h: '1 h 12 m' },
    ],
    files: [{ ext: 'PDF', n: 'Services v2 feedback', m: 'From Dr. Sana · 28 Nov' }, { ext: 'XLS', n: 'Rate card 2026', m: 'Client upload · shared' }, { ext: 'FIG', n: 'Services v3 draft', m: 'Hamza · internal' }],
    comments: [
      { who: 'Sara Javed', when: '30 Nov 10:05', at: '@Hamza Ali', t: 'Dr. Sana wants prices visible. Use the rate card she uploaded, not last year’s.' },
      { who: 'Hamza Ali', when: '30 Nov 15:20', t: 'Done for 11 of 14. Three services have no price in the sheet.' },
      { who: 'Sara Javed', when: 'Today 10:31', t: 'Asked Dr. Sana on WhatsApp for the 3 missing prices.' },
    ],
  },
  mockups: {
    code: 'Crescent Clinics website · Design: 9 page templates', title: 'Final homepage mockups', project: 'Crescent Clinics website',
    assignee: 'Hamza Ali', start: '23 Nov 2026', due: '28 Nov 2026 · 3 days late', estimate: '12 h', logged: '10.5 of 12 h', loggedPct: 88,
    checks: [], checksDone: 0, entries: [], files: [], kv: 'task.mockups',
    comments: [{ who: 'Sara Javed', when: 'Today 09:42', at: '@Hamza', t: 'can you show 2 hero options at 16:30?' }],
  },
};

const STATUSES = ['To do', 'In progress', 'In review', 'Done', 'Cancelled'] as const;
type DStatus = (typeof STATUSES)[number];

function TaskPage({ id }: { id: string }) {
  const { role, get, put } = useTeam();
  const toast = useToast();
  const d = DETAILS[id] ?? DETAILS['TSK-0214'];
  const [localStatus, setLocalStatus] = useState<DStatus>('In progress');
  const kvState = d.kv ? get<string>(d.kv, 'open') : '';
  const status: DStatus = d.kv ? (kvState === 'review' ? 'In review' : kvState === 'done' ? 'Done' : localStatus === 'To do' || localStatus === 'Cancelled' ? localStatus : 'In progress') : localStatus;
  const setStatus = (s: DStatus) => {
    if (d.kv) put(d.kv, s === 'In review' ? 'review' : s === 'Done' ? 'done' : 'open');
    setLocalStatus(s);
  };
  const [checks, setChecks] = useState(d.checks.map((_, i) => i < d.checksDone));
  const [blocked, setBlocked] = useState(false);
  const [visible, setVisible] = useState(true);
  const [note, setNote] = useState('');
  const [noteErr, setNoteErr] = useState(false);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState(d.comments);
  const [running, setRunning] = useState(false);
  const reviewer = role === 'owner' || role === 'admin' || role === 'manager';
  const doer = role === 'member' || reviewer;
  const cancelled = status === 'Cancelled';
  const done = checks.filter(Boolean).length;

  const foot = blocked ? 'Sara is told if it stays blocked a working day.'
    : status === 'In progress' ? 'Review is on: Sara approves before Done.'
    : status === 'In review' ? 'Submitted · waiting 0 days'
    : status === 'To do' ? 'Not started yet.'
    : status === 'Done' ? 'Approved by Sara.' : 'Cancelled tasks are read only.';

  return (
    <TeamShell active="my-work">
      <nav aria-label="Breadcrumb" className="td-crumbs"><a href="#/my-work">My work</a> / <a href="#/projects/crescent">{d.project}</a> / Tasks</nav>
      <article className={cancelled ? 'td-stack td-dim' : 'td-stack'}>
        <div>
          <p className="td-muted td-small td-m0">{d.code}</p>
          <h1 className="td-h1">{d.title}</h1>
        </div>

        <div className="td-status" role="radiogroup" aria-label="Status">
          {STATUSES.map((s) => (
            <button
              key={s} type="button" role="radio" aria-checked={status === s}
              className={status === s ? `td-st td-st--on td-st--${s.replace(' ', '-').toLowerCase()}` : 'td-st'}
              disabled={!doer || (!reviewer && (s === 'Done' || s === 'Cancelled'))}
              onClick={() => setStatus(s)}
            >{s}</button>
          ))}
          <button type="button" className={blocked ? 'td-st td-st--blocked' : 'td-st'} aria-pressed={blocked} disabled={!doer} onClick={() => setBlocked(!blocked)}><Flag aria-hidden="true" /> {blocked ? 'Blocked' : 'Flag as blocked'}</button>
        </div>

        {blocked && (
          <Alert tone="danger" title={`Flagged as blocked · status stays ${status}, the card stays in its column`} action={<Button size="sm" onClick={() => setBlocked(false)}>Clear flag</Button>}>
            Blocked reason: Waiting for Dr. Sana to confirm prices for 3 new services. Asked on WhatsApp 1 Dec 10:30. Blocked by: Client · Dr. Sana Mir · since today
          </Alert>
        )}
        {status === 'In review' && reviewer && (
          <Card variant="panel" className="td-stack">
            <p className="td-small td-m0">Hamza submitted this for review. Review is on for this project, so only you or the task creator can mark it Done.</p>
            <Field label="Note for Hamza (needed for Request changes)" error={noteErr ? 'Write what should change, so Hamza knows what to fix.' : undefined}>
              <Input placeholder="What should change?" value={note} onChange={(e) => { setNote(e.target.value); setNoteErr(false); }} />
            </Field>
            <div className="td-row">
              <Button variant="primary" onClick={() => { setStatus('Done'); toast.success('Approved and marked Done. Hamza is told.'); }}>Approve and mark Done</Button>
              <Button onClick={() => { if (!note.trim()) { setNoteErr(true); return; } setStatus('In progress'); setNote(''); toast.success('Sent back to Hamza with your note.'); }}>Request changes</Button>
            </div>
          </Card>
        )}
        {status === 'In review' && !reviewer && <Alert tone="info" title="In review">Waiting for Sara Javed to approve. It moves to Done when she does.</Alert>}
        {cancelled && (
          <Alert tone="neutral" title="Cancelled" action={<Button size="sm" onClick={() => setStatus('To do')}>Restore</Button>}>Read only; logged time stays on the project.</Alert>
        )}

        <div className="td-cols">
          <div className="td-stack">
            {d.description && <section><h2 className="td-h3">Description</h2><p className="td-p">{d.description}</p></section>}
            {d.checks.length > 0 && (
              <section className="td-stack td-gap-s">
                <h2 className="td-h3">Checklist · {done} of {d.checks.length}</h2>
                {d.checks.map((c, i) => (
                  <Checkbox key={c} label={c} checked={checks[i]} disabled={cancelled || !doer} onCheckedChange={(v) => setChecks((xs) => xs.map((x, j) => (j === i ? !!v : x)))} />
                ))}
              </section>
            )}
            {d.deps && (
              <section>
                <h2 className="td-h3">Dependencies</h2>
                <p className="td-p">Waits on <strong>{d.deps.waits}</strong> <span className="td-muted">{d.deps.waitsNote}</span></p>
                <p className="td-p">Blocks <strong>{d.deps.blocks}</strong> <span className="td-muted">{d.deps.blocksNote}</span></p>
              </section>
            )}
            <section className="td-stack td-gap-s">
              <h2 className="td-h3">Time</h2>
              <div className="td-row">
                <span className={running ? 'td-run cos-num td-big' : 'cos-num td-big td-muted'}>{running ? '00:00:01' : '00:00:00'}</span>
                <Button size="sm" leadingIcon={running ? <Square /> : <Play />} disabled={cancelled || !doer} onClick={() => { setRunning(!running); if (running) toast.success('Time saved to this task.'); }}>{running ? 'Stop timer' : 'Start timer'}</Button>
                <Button size="sm" variant="ghost" disabled={cancelled || !doer} onClick={() => toast.success('Add time by hand: date, hours, note, billable.')}>+ Add time</Button>
              </div>
              {d.entries.length > 0 && (
                <ul className="td-list">
                  {d.entries.map((e) => <li key={e.d + e.n}><span className="td-muted td-small">{e.d}</span><span className="td-grow td-small">{e.n}</span><strong className="cos-num td-small">{e.h}</strong><Badge size="dense">Billable</Badge></li>)}
                </ul>
              )}
            </section>
            {d.files.length > 0 && (
              <section className="td-stack td-gap-s">
                <h2 className="td-h3">Files · {d.files.length}</h2>
                <ul className="td-list">
                  {d.files.map((f) => <li key={f.n}><span className="td-ext">{f.ext}</span><div className="td-two"><strong>{f.n}</strong><span>{f.m}</span></div></li>)}
                </ul>
              </section>
            )}
            <section className="td-stack td-gap-s">
              <h2 className="td-h3">Comments · {comments.length} · internal, unless you @mention a client contact</h2>
              <ul className="td-comments">
                {comments.map((c, i) => (
                  <li key={i}><Avatar name={c.who === 'You' ? `${role}` : c.who} size={28} /><div><strong>{c.who}</strong> <span className="td-muted td-small">· {c.when}</span><p className="td-p">{c.at && <span className="td-at">{c.at} </span>}{c.t}</p></div></li>
                ))}
              </ul>
              {role !== 'viewer' && (
                <div className="td-stack td-gap-s">
                  <Textarea aria-label="Add a comment" placeholder="Add a comment" value={comment} onChange={(e) => setComment(e.target.value)} autoGrow />
                  <div className="td-row">
                    <Button size="sm" variant="soft" disabled={!comment.trim()} onClick={() => { setComments((cs) => [...cs, { who: 'You', when: 'now', t: comment.trim() }]); setComment(''); }}>Post</Button>
                    <span className="td-muted td-small">Only people on this project and its client contacts are listed.</span>
                  </div>
                </div>
              )}
            </section>
          </div>

          <aside className="td-stack">
            <Card variant="panel" className="td-stack">
              <dl className="td-facts">
                <dt>Assignee</dt><dd>{d.assignee}</dd>
                <dt>Reviewer</dt><dd>Sara Javed (PM)</dd>
                <dt>Start date</dt><dd>{d.start}</dd>
                <dt>Due date</dt><dd>{d.due}</dd>
                <dt>Estimate</dt><dd>{d.estimate}</dd>
              </dl>
              <Progress value={d.loggedPct} label="Logged" valueText={d.logged} aria-label={`${d.loggedPct}% of estimate`} />
            </Card>
            <Card variant="panel">
              <Checkbox
                label="Client can see this task" checked={visible} disabled={!reviewer} onCheckedChange={(v) => setVisible(!!v)}
                description={visible ? 'Portal shows title, status and due date. Comments, time and files stay internal.' : 'Hidden from the portal.'}
              />
            </Card>
          </aside>
        </div>

        <div className="td-footbar">
          <span className="td-muted td-small">{foot}</span>
          {status === 'In progress' && role === 'member' && !blocked && (
            <Button variant="primary" onClick={() => { setStatus('In review'); toast.success('Sent to Sara Javed for review.'); }}>Submit for review</Button>
          )}
          {status === 'In progress' && reviewer && !blocked && (
            <Button variant="primary" onClick={() => { setStatus('Done'); toast.success('Marked Done.'); }}>Approve</Button>
          )}
          {cancelled && <Button onClick={() => setStatus('To do')}>Restore task</Button>}
        </div>
      </article>
    </TeamShell>
  );
}

function MyWork({ sub }: { sub: string[] }) {
  return sub[0] ? <TaskPage key={sub[0]} id={sub[0]} /> : <MyWorkList />;
}

/* ------------------------------------------------------------------ */
/* Workload (design: Workload) — view only in the first pass           */

type Cell = { h: number; cap: number; note?: string; leave?: string; leaveDays?: number };
const c = (h: number, cap: number, note?: string, leave?: string, leaveDays?: number): Cell => ({ h, cap, note, leave, leaveDays });
const LOAD = [
  { name: 'Hamza Ali', role: 'Designer · 40 h', cells: [c(46, 40, '115% · over'), c(38, 40), c(30, 40), c(12, 40)] },
  { name: 'Sara Javed', role: 'Project manager · 40 h', cells: [c(37, 40), c(34, 40), c(28, 40), c(20, 40)] },
  { name: 'Hina Raza', role: 'Support · 40 h', cells: [c(31, 40), c(30, 40), c(30, 40), c(16, 16, '100% · 2 days', '24–26 Dec', 3)] },
  { name: 'Bilal Ahmed', role: 'Sales · 40 h', cells: [c(26, 40), c(24, 40), c(22, 40), c(18, 40)] },
  { name: 'Usman Tariq', role: 'Developer · 40 h', cells: [c(19, 40, '48% · 21 h free'), c(36, 40), c(42, 40, '105% · over'), c(30, 40)] },
];

function Workload() {
  const { role, viewOnly } = useTeam();
  const toast = useToast();
  const [moved, setMoved] = useState(false);
  const [hidden, setHidden] = useState(false);
  const ro = viewOnly('workload');
  const level = (x: Cell) => { const pct = x.h / x.cap; return pct > 1 ? 'over' : pct >= 0.85 ? 'near' : 'ok'; };
  const rows = LOAD.map((r) =>
    moved && r.name === 'Hamza Ali' ? { ...r, cells: [c(40, 40), ...r.cells.slice(1)] }
    : moved && r.name === 'Usman Tariq' ? { ...r, cells: [c(25, 40), ...r.cells.slice(1)] } : r);

  return (
    <TeamShell active="workload">
      <PageHeader
        title="Workload"
        description="Planned hours against each person's weekly capacity · leave and holidays already taken off"
        actions={
          <>
            <Select aria-label="Team" defaultValue="all" options={[{ value: 'all', label: role === 'manager' ? 'Team: Design' : 'Team: all' }, { value: 'design', label: 'Team: Design' }]} />
            <Select aria-label="Weeks" defaultValue="4" options={[{ value: '4', label: 'Next 4 weeks' }, { value: '8', label: 'Next 8 weeks' }]} />
          </>
        }
      />
      {ro && <ReadOnlyNote>Read only. Time entries and workload are readable (no export). Cost rates and costs per person stay hidden.</ReadOnlyNote>}
      <ul className="td-legend">
        <li><i className="td-sw td-lc--ok" />Under 85%: has room</li>
        <li><i className="td-sw td-lc--near" />85–100%: nearly full</li>
        <li><i className="td-sw td-lc--over" />Over 100%: over capacity, move work</li>
        <li><i className="td-sw td-sw--leave" />On leave or holiday: capacity removed</li>
      </ul>
      <Card variant="flush" className="td-scroll">
        <table className="td-load" aria-label="Hours by person and week">
          <thead><tr><th scope="col">Person</th>{['This week · 30 Nov', '7 Dec', '14 Dec', '21 Dec'].map((w) => <th scope="col" key={w}>{w}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <th scope="row"><span className="td-person"><Avatar name={r.name} size={28} /><span className="td-two"><strong>{r.name}</strong><span>{r.role}</span></span></span></th>
                {r.cells.map((x, i) => (
                  <td key={i}>
                    <div className="td-lc" title={`${Math.round((x.h / x.cap) * 100)}% of capacity`}>
                      <div className={`td-lc__work td-lc--${level(x)}`} style={{ flex: x.leave ? 5 - (x.leaveDays ?? 0) : 1 }}>
                        <strong className="cos-num">{x.h} / {x.cap} h</strong>
                        <span>{x.note ?? `${Math.round((x.h / x.cap) * 100)}%`}</span>
                      </div>
                      {x.leave && <div className="td-lc__leave" style={{ flex: x.leaveDays }}>Leave<span>{x.leave}</span></div>}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <p className="td-muted td-small">
        <strong>Colours.</strong> Green under 85% of capacity, amber 85–100%, red over 100%. Capacity comes from each person&apos;s working time; approved leave and workspace holidays show as a grey block and are taken off capacity before the percentage is worked out.
      </p>
      <p className="td-muted td-small">
        <strong>Who sees this.</strong> Owner and Admin see everyone; Managers see their team; Viewers can read it. Sales, Members, Finance and Support do not see other people&apos;s time or workload: the page is not in their sidebar, and assignee pickers they use show names without load.
      </p>
      <Card variant="panel" className="td-stack">
        <CardHeader title={ro ? "Hamza's tasks this week" : "Hamza's tasks this week · drag one to someone with room"} />
        <ul className="td-list">
          <li><div className="td-two">{ro ? <strong>Services page v3</strong> : <a href="#/my-work/TSK-0214"><strong>Services page v3</strong></a>}<span>Crescent Clinics · 8 h · due 3 Dec</span></div></li>
          <li><div className="td-two"><strong>Packaging artwork, 3 flavours</strong><span>Zaitoon Foods · 12 h · due 5 Dec</span></div></li>
        </ul>
        {!ro && !hidden && (
          moved ? (
            <Alert tone="success" title="Moved to Usman">&quot;Social posts, December&quot; is now Usman&apos;s. Hamza is at 40 h this week.</Alert>
          ) : (
            <AISuggestion actions={<><Button size="sm" variant="ai-solid" onClick={() => { setMoved(true); toast.success('Moved "Social posts, December" to Usman. Both are told.'); }}>Move it</Button><Button size="sm" variant="quiet" onClick={() => setHidden(true)}>Dismiss</Button></>}>
              Suggested: give &quot;Social posts, December&quot; to Usman. Usman has 21 h free this week · brings Hamza to 40 h
            </AISuggestion>
          )
        )}
      </Card>
    </TeamShell>
  );
}

export const DELIVER_ROUTES: TeamRoutes = { projects: Projects, 'my-work': MyWork, workload: Workload };
