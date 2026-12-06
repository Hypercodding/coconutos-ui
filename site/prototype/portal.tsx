'use client';
import { useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { Button, ChatBubble, Field, FileList, FileRow, Input, Sheet, Switch, Textarea, useToast } from '@coconutos/ui';
import {
  ActionCard, AIAnswerCard, AskCard, BackLink, ChangeRequestCard, Composer, ContactRow, FilterPills, InvoiceCard, InvoiceRow, InvoiceTotals,
  MessageBubble, MessageThread, MilestoneList, MilestoneTiles, PortalCard, PortalColumns, PortalPageHeader, PortalSection, PortalShell,
  ProjectSummaryCard, RatingScale, SubPageHeader, ThreadDivider, TicketCard, TodoList, TodoRow, UpdatesList, portalNav,
} from '@coconutos/ui/portal';
import { brand, invoices, milestones, pkr, pm } from './data';
import { useProto } from './store';

const nav = portalNav((k) => (k === 'home' ? '#/' : `#/${k}`));

function Shell({ active, children }: { active?: string; children: React.ReactNode }) {
  const { user } = useProto();
  const toast = useToast();
  return (
    <PortalShell
      brand={brand}
      clientName="Crescent Clinics"
      user={user}
      nav={nav}
      active={active}
      accountHref="#/account"
      askHref="#/ask"
      onSearch={() => toast.success('Search opens here: projects, files, invoices and requests.')}
    >
      {children}
    </PortalShell>
  );
}

function openInvoices(paid: boolean, proofSent: boolean) {
  return invoices.map((i) => (i.number === 'INV-0149' && (paid || proofSent) ? { ...i, status: paid ? ('paid' as const) : ('checking' as const), dueText: undefined } : i));
}

export function Home() {
  const { s, user } = useProto();
  const list = openInvoices(s.paid, s.proofSent);
  const toPay = list.filter((i) => i.status === 'due' || i.status === 'part-paid' || i.status === 'overdue').reduce((a, i) => a + i.amount, 0);
  const checking = list.filter((i) => i.status === 'checking').reduce((a, i) => a + i.amount, 0);
  const actions = [
    !s.designApproved && !s.changesAsked && { key: 'r', title: 'Approve Home page design v2', meta: "Website · sent 29 Nov · Ali Raza approved, you're next", due: 'Due 3 Dec', cta: 'Review', href: '#/review' },
    s.crDecision === 'open' && { key: 'c', title: 'Change request: Urdu pages', meta: '+PKR 180,000 · +6 working days', due: 'Decide by 4 Dec', cta: 'Decide', href: '#/project' },
    !s.paid && !s.proofSent && { key: 'p', title: 'Pay PKR 45,000 left on INV-0149', meta: 'Photography day · part paid', due: 'Due 5 Dec', cta: 'Pay', href: '#/pay/part-paid' },
  ].filter(Boolean) as Array<{ key: string; title: string; meta: string; due: string; cta: string; href: string }>;

  return (
    <Shell active="home">
      <PortalPageHeader title={`Hello, ${user.first}`} aside="Tuesday 1 Dec 2026" />
      <PortalSection title="Needs your action" count={actions.length || undefined}>
        {actions.length ? (
          <div className="cos-p-action-grid">
            {actions.map((a, i) => (
              <ActionCard key={a.key} title={a.title} meta={a.meta} due={a.due} ctaLabel={a.cta} ctaVariant={i === 0 ? 'primary' : 'secondary'} href={a.href} />
            ))}
          </div>
        ) : (
          <PortalCard><p className="cos-p-meta" style={{ margin: 0 }}>Nothing is waiting for you. We&apos;ll message you on WhatsApp when something is.</p></PortalCard>
        )}
      </PortalSection>
      <PortalColumns
        main={
          <>
            <PortalSection title="Your projects" action={<a href="#/projects">All projects</a>}>
              <ProjectSummaryCard name="Crescent Clinics website" href="#/project" progress={s.designApproved ? 55 : 42} summary={s.designApproved ? 'Now: Build, starts 2 Dec · Next: Launch, 8 Jan 2027' : 'Now: Design, waiting for your approval · Next: Build, due 19 Dec'} pm={pm}>
                <MilestoneTiles items={milestones} />
              </ProjectSummaryCard>
            </PortalSection>
            <PortalCard style={{ padding: '4px 20px 8px' }}>
              <h2 style={{ margin: '16px 0 6px', fontSize: 16 }}>Recent updates</h2>
              <UpdatesList
                items={[
                  ...(s.designApproved ? [{ id: '0', when: 'Just now', who: 'You', what: 'approved Home page design v2', detail: 'Clinic website · Build can start' }] : []),
                  { id: '1', when: '30 Nov', who: 'Ali Raza', what: 'approved Home page design v2', detail: 'Clinic website · 1 of 2 approvals' },
                  { id: '2', when: '29 Nov', who: 'Hina Raza', what: 'resolved your request T-0322', detail: 'Update clinic timings on Google' },
                ]}
              />
            </PortalCard>
          </>
        }
        side={
          <>
            <PortalSection title="Invoices" action={<a href="#/invoices">All invoices</a>}>
              <PortalCard compact style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <InvoiceTotals items={[{ label: 'To pay', value: pkr(toPay) }, { label: 'Being checked', value: pkr(checking) }]} />
                {list.filter((i) => i.status !== 'paid').slice(0, 3).map((i) => (
                  <InvoiceRow
                    key={i.number}
                    number={i.number}
                    title={i.title}
                    amount={pkr(i.amount)}
                    href={i.status === 'checking' ? '#/pay/checking' : i.status === 'part-paid' ? '#/pay/part-paid' : '#/pay'}
                    tone={i.status === 'part-paid' ? 'warning' : i.status === 'checking' ? 'info' : undefined}
                    statusText={i.status === 'part-paid' ? 'Part paid · PKR 45,000 left · due 5 Dec' : i.status === 'checking' ? "We're checking your transfer" : `Due ${i.dueText}`}
                  />
                ))}
              </PortalCard>
            </PortalSection>
            <PortalSection title="Support" action={<a href="#/support">All requests</a>}>
              {s.tickets.slice(0, 2).map((t) => <TicketCard key={t.id} href={t.resolved ? '#/thread/resolved' : '#/thread'} title={t.title} meta={t.meta} needsYou={t.needsYou} />)}
            </PortalSection>
            <AskCard size="desktop" onAsk={(q) => { window.location.hash = `/ask?q=${encodeURIComponent(q)}`; }} suggestions={['What do we owe?', "What's waiting for me?"]} helper="Answers come only from Crescent Clinics' own projects, files, invoices and requests." />
          </>
        }
      />
    </Shell>
  );
}

export function Projects() {
  const { s } = useProto();
  return (
    <Shell active="projects">
      <PortalPageHeader title="Projects" />
      <ProjectSummaryCard name="Crescent Clinics website" href="#/project" progress={s.designApproved ? 55 : 42} summary="Now: Design · Next: Build, due 19 Dec" pm={pm} />
      <ProjectSummaryCard name="Social media retainer" href="#/project" status="Active" summary="December calendar shared · 12 posts planned" pm={pm} />
      <ProjectSummaryCard name="Google Business profile" href="#/project" status="Finished" summary="Finished 12 Oct 2026" />
    </Shell>
  );
}

export function Project() {
  const { s, set, user } = useProto();
  const toast = useToast();
  const [photos, setPhotos] = useState(false);
  return (
    <Shell active="projects">
      <PortalPageHeader back={<BackLink href="#/projects">Projects</BackLink>} title="Crescent Clinics website" description={<>Project manager: Sara Javed · <a href="#/thread">Message</a></>} />
      <PortalSection title="Change requests" count={s.crDecision === 'open' ? '1 to decide' : undefined}>
        <ChangeRequestCard
          canApprove={user.isAdmin}
          state={s.crDecision}
          title="Urdu version of 6 pages"
          description="Translate and lay out Home, About, Services, Doctors, Contact and Book in Urdu, right to left, with a language switch in the menu."
          extraCost={pkr(180000, true)}
          extraTime="+6 working days"
          impact="If approved, launch moves from 8 Jan to 18 Jan 2027 and PKR 180,000 is added to the final invoice."
          onApprove={() => { set({ crDecision: 'approved' }); toast.success('Change approved. Sara has been told.'); }}
          onDecline={() => { set({ crDecision: 'declined' }); toast.success('Change declined. Sara has been told.'); }}
          onAsk={() => toast.success('We asked Dr. Sana Mir to decide.')}
          decidedText={s.crDecision === 'approved' ? `Approved by ${user.isAdmin ? 'you' : 'Dr. Sana Mir'} just now` : 'Declined just now'}
        />
      </PortalSection>
      <PortalSection title="Milestones"><MilestoneList items={milestones} /></PortalSection>
      <PortalSection title="To-dos">
        <TodoList>
          <TodoRow title="Approve Home page design v2" meta={s.designApproved ? 'You · done just now' : 'You · waiting since 29 Nov'} mine={!s.designApproved} done={s.designApproved} />
          <TodoRow title="Send doctor photos (min. 1 per doctor)" meta="You · due 3 Dec" mine done={photos} onToggle={setPhotos} />
          <TodoRow title="Write doctor profile texts" meta="Coconut Studio · in progress" />
        </TodoList>
      </PortalSection>
      <PortalSection title="Files and designs">
        <FileList>
          <FileRow name="Home page design v2.fig" size={4_200_000} kind="FIG" meta="Waiting for your review" action={<Button size="sm" variant="primary" onClick={() => (window.location.hash = '/review')}>Review</Button>} />
          <FileRow name="Sitemap v3.pdf" size={340_000} kind="PDF" action={<Button size="sm" variant="ghost" aria-label="Download Sitemap v3.pdf" leadingIcon={<Download />} />} />
        </FileList>
      </PortalSection>
      <ContactRow name={pm.name} role={pm.role} whatsappHref={pm.whatsappHref} />
    </Shell>
  );
}

type Filter = 'all' | 'pay' | 'checking' | 'paid';
export function Invoices() {
  const { s, user } = useProto();
  const toast = useToast();
  const [f, setF] = useState<Filter>('all');
  const list = openInvoices(s.paid, s.proofSent);
  const is = (i: (typeof list)[number], k: Filter) => k === 'all' || (k === 'pay' ? i.status === 'due' || i.status === 'part-paid' || i.status === 'overdue' : i.status === k);
  const shown = list.filter((i) => is(i, f));
  return (
    <Shell active="invoices">
      <PortalPageHeader title="Invoices" />
      <FilterPills<Filter>
        value={f}
        onChange={setF}
        options={(['all', 'pay', 'checking', 'paid'] as Filter[]).map((k) => ({ value: k, label: { all: 'All', pay: 'To pay', checking: 'Being checked', paid: 'Paid' }[k], count: list.filter((i) => is(i, k)).length }))}
      />
      <InvoiceTotals items={[{ label: 'To pay', value: pkr(list.filter((i) => is(i, 'pay')).reduce((a, i) => a + i.amount, 0)) }, { label: 'Being checked', value: pkr(list.filter((i) => is(i, 'checking')).reduce((a, i) => a + i.amount, 0)) }]} />
      {shown.map((i) => (
        <InvoiceCard
          key={i.number}
          title={i.title}
          number={i.number}
          issued={`Issued ${i.issued}`}
          amount={pkr(i.amount)}
          status={i.status}
          dueText={i.dueText}
          note={i.status === 'part-paid' ? 'PKR 40,000 paid on 25 Nov · PKR 45,000 left' : undefined}
          canPay={user.isAdmin}
          payHref={i.status === 'part-paid' ? '#/pay/part-paid' : '#/pay'}
          askToPay={<Button size="md" onClick={() => toast.success('We asked Dr. Sana Mir to pay.')}>Ask Dr. Sana to pay</Button>}
          downloadHref="#"
        />
      ))}
      <Button variant="brand-outline" size="lg" fullWidth leadingIcon={<Download />}>Download statement (PDF)</Button>
    </Shell>
  );
}

export function Support() {
  const { s, set } = useProto();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  return (
    <Shell active="support">
      <PortalPageHeader title="Support" description="Ask for a change, report a problem or ask a question. We reply within one working day." />
      <Sheet
        side="bottom"
        open={open}
        onOpenChange={setOpen}
        title="Raise a request"
        trigger={<Button variant="primary" size="lg" fullWidth leadingIcon={<Plus />}>Raise a request</Button>}
        footer={
          <Button variant="primary" size="lg" fullWidth disabled={!title.trim()} onClick={() => {
            const id = `T-0${326 + s.tickets.length}`;
            set({ tickets: [{ id, title, meta: `${id} · Open · just now` }, ...s.tickets] });
            setOpen(false); setTitle('');
            toast.success(`Request ${id} sent. We'll reply on WhatsApp.`);
          }}>Send request</Button>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="What do you need?"><Input size="lg" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Add a new doctor to the website" /></Field>
          <Field label="Details" optional><Textarea autoGrow placeholder="Anything that helps us: links, page names, screenshots" /></Field>
        </div>
      </Sheet>
      {s.tickets.map((t) => <TicketCard key={t.id} href={t.resolved ? '#/thread/resolved' : '#/thread'} title={t.title} meta={t.meta} needsYou={t.needsYou} />)}
    </Shell>
  );
}

export function Thread({ resolved }: { resolved?: boolean }) {
  const [msgs, setMsgs] = useState<Array<{ side: 'me' | 'them'; body: string; time: string; sender?: string }>>([]);
  const [rating, setRating] = useState<number | null>(null);
  const toast = useToast();
  return (
    <Shell active="support">
      <SubPageHeader backHref="#/support" backLabel="Support" title={resolved ? 'Update clinic timings on Google' : 'Contact form emails not arriving'} subtitle={resolved ? 'T-0322 · Resolved' : 'T-0325 · Open · Hina Raza'} />
      <MessageThread>
        <MessageBubble side="me" time="09:12">{resolved ? 'Please change Saturday timings to 10:00–16:00 on Google.' : 'The contact form emails are not arriving since yesterday.'}</MessageBubble>
        <ThreadDivider>Hina Raza picked this up · 09:30</ThreadDivider>
        <MessageBubble side="them" sender="Hina Raza" time="10:40">
          {resolved ? 'Done. Google can take up to a day to show it.' : 'Found it: the mail password changed. Fixed now. Can you send a test from the website?'}
        </MessageBubble>
        {msgs.map((m, i) => <MessageBubble key={i} side={m.side} sender={m.sender} time={m.time}>{m.body}</MessageBubble>)}
      </MessageThread>
      {resolved ? (
        <PortalCard>
          <RatingScale value={rating} onChange={(v) => { setRating(v); toast.success('Thanks. Your rating helps us improve.'); }} />
          <Button style={{ marginTop: 12 }} onClick={() => toast.success('Request reopened. Hina has been told.')}>Reopen request</Button>
        </PortalCard>
      ) : (
        <Composer
          variant="message"
          placeholder="Write a message"
          onAttach={() => toast.success('File picker opens here.')}
          onSubmit={(body) => {
            setMsgs((m) => [...m, { side: 'me', body, time: 'now' }]);
            setTimeout(() => setMsgs((m) => [...m, { side: 'them', sender: 'Hina Raza', body: 'Thanks, got it. Checking now.', time: 'now' }]), 1200);
          }}
        />
      )}
    </Shell>
  );
}

const ANSWERS: Array<[RegExp, string, Array<{ label: string; href: string }>]> = [
  [/owe|pay|invoice/i, 'You owe PKR 225,000: PKR 45,000 left on INV-0149 (due 5 Dec) and PKR 180,000 on INV-0152 (due 16 Dec). PKR 38,000 for INV-0145 is being checked.', [{ label: 'INV-0149', href: '#/pay/part-paid' }, { label: 'INV-0152', href: '#/pay' }]],
  [/wait|need|action|me/i, 'Two things: approve Home page design v2 (due 3 Dec) and decide on the Urdu pages change request (by 4 Dec).', [{ label: 'Home page design v2', href: '#/review' }, { label: 'Change request', href: '#/project' }]],
  [/launch|when|date|deadline/i, 'Launch is planned for 8 Jan 2027. If you approve the Urdu pages change, it moves to 18 Jan 2027.', [{ label: 'Clinic website', href: '#/project' }]],
];

export function Ask() {
  const { route } = useProto();
  const first = new URLSearchParams(route.split('?')[1] ?? '').get('q');
  const [qs, setQs] = useState<string[]>(first ? [first] : []);
  return (
    <Shell>
      <PortalPageHeader back={<BackLink href="#/">Home</BackLink>} title="Ask about your projects" description="Answers come only from your own projects, files, invoices and requests, with sources." />
      {qs.map((q, i) => {
        const hit = ANSWERS.find(([re]) => re.test(q));
        return (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <ChatBubble role="user">{q}</ChatBubble>
            {hit ? (
              <AIAnswerCard sources={hit[2]} onFeedback={() => {}}>{hit[1]}</AIAnswerCard>
            ) : (
              <AIAnswerCard onFeedback={() => {}}>I couldn&apos;t find that in your projects. <a href="#/support">Raise a request</a> and the team will answer.</AIAnswerCard>
            )}
          </div>
        );
      })}
      <AskCard onAsk={(q) => setQs((x) => [...x, q])} suggestions={['What do we owe?', "What's waiting for me?", 'When is launch?']} helper="Try one of the suggestions." />
    </Shell>
  );
}

export function Account() {
  const { user, reset } = useProto();
  return (
    <Shell>
      <SubPageHeader backHref="#/" backLabel="Home" title="Your account" subtitle={`${user.name} · ${user.role}`} />
      <PortalCard style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Switch label="WhatsApp messages" description="Invoices, approvals and replies to your requests" defaultChecked />
        <Switch label="Email copies" description="sana@crescentclinics.pk" defaultChecked />
        <Switch label="Weekly summary" description="Mondays at 09:00" />
      </PortalCard>
      <Button size="lg" fullWidth onClick={() => reset()}>Reset prototype</Button>
      <Button size="lg" variant="quiet" fullWidth onClick={() => (window.location.hash = '/signin')}>Sign out</Button>
    </Shell>
  );
}
