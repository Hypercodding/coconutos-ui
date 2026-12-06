import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { formatMoney } from '../src';
import {
  ActionCard, AskCard, BackLink, BankDetails, Callout, CardPayButton, ChangeRequestCard, CommentCard, Composer, ConsentCheckbox, InvoiceRow,
  InvoiceSummaryCard, InvoiceTotals, LineItems, MilestoneList, MilestoneTiles, PortalCard, PortalColumns, PortalHeader, PortalPageHeader, PortalSection,
  PortalShell, PortalStatusPage, ProjectSummaryCard, ProposalOptionCard, PublicPage, SignaturePad, SignerOrder, StatusTimeline, StickyActionBar,
  TapToSign, TicketCard, TodoList, TodoRow, TotalsCard, ApprovalChips, UpdatesList, portalNav, type Milestone,
} from '../src/portal';

const meta: Meta = { title: 'Client portal', parameters: { layout: 'fullscreen' } };
export default meta;
type S = StoryObj;

const brand = { name: 'Coconut Studio' };
const sana = { name: 'Dr. Sana Mir', initials: 'SM', role: 'Client Admin', isAdmin: true };
const nav = portalNav((k) => `#${k}`);
const pm = { name: 'Sara Javed', role: 'Project manager', whatsappHref: 'https://wa.me/923001234567' };
const milestones: Milestone[] = [
  { name: 'Discovery and sitemap', date: 'Finished 6 Nov', status: 'Done', tone: 'success' },
  { name: 'Design', date: 'Planned 28 Nov', status: 'Waiting for you', tone: 'warning' },
  { name: 'Build', date: 'Due 19 Dec', status: 'Not started', tone: 'neutral' },
  { name: 'Launch', date: 'Planned 8 Jan 2027', status: 'Not started', tone: 'neutral' },
];

const Actions = () => (
  <div className="cos-p-action-grid">
    <ActionCard title="Approve Home page design v2" meta="Website · sent 29 Nov · Ali Raza approved, you're next" due="Due 3 Dec" ctaLabel="Review" ctaVariant="primary" href="#review" />
    <ActionCard title="Change request: Urdu pages" meta="+PKR 180,000 · +6 working days" due="Decide by 4 Dec" ctaLabel="Decide" href="#cr" />
    <ActionCard title="Pay PKR 45,000 left on INV-0149" meta="Photography day · part paid" due="Due 5 Dec" ctaLabel="Pay" href="#pay" />
  </div>
);

const InvoicesCard = ({ size = 'phone' as 'phone' | 'desktop' }) => (
  <PortalCard compact style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <InvoiceTotals size={size} items={[{ label: 'To pay', value: formatMoney(225000, 'PKR') }, { label: 'Being checked', value: formatMoney(38000, 'PKR') }]} />
    <InvoiceRow number="INV-0149" title="Photography day" statusText="Part paid · PKR 45,000 left · due 5 Dec" tone="warning" amount="PKR 45,000" href="#" />
    <InvoiceRow number="INV-0152" title="Retainer, December" statusText="Due 16 Dec" amount="PKR 180,000" href="#" />
    <InvoiceRow number="INV-0145" title="Domain and hosting" statusText="We're checking your transfer" tone="info" amount="PKR 38,000" href="#" />
    <a href="#invoices" style={{ fontWeight: 600 }}>All invoices</a>
  </PortalCard>
);

export const HomePhone: S = {
  name: 'Home · phone',
  globals: { viewport: { value: 'phone' } },
  render: () => (
    <PortalShell brand={brand} clientName="Crescent Clinics" user={sana} nav={nav} active="home">
      <PortalPageHeader title="Hello, Dr. Sana" />
      <PortalSection title="Needs your action" count={3}><Actions /></PortalSection>
      <PortalSection title="Your projects">
        <ProjectSummaryCard name="Clinic website" progress={42} summary="Now: Design, waiting for your approval · Next: Build, due 19 Dec" pm={pm} />
        <ProjectSummaryCard name="Social media retainer" status="Active" summary="December calendar shared · 12 posts planned" pm={pm} />
      </PortalSection>
      <PortalSection title="Invoices"><InvoicesCard /></PortalSection>
      <AskCard onAsk={() => {}} helper="Answers come only from your own projects, files and invoices. If it can't answer, it offers to open a support request." />
    </PortalShell>
  ),
};

export const HomeDesktop: S = {
  name: 'Home · desktop',
  globals: { viewport: { value: 'desktop' } },
  render: () => (
    <PortalShell brand={brand} clientName="Crescent Clinics" user={sana} nav={nav} active="home" onSearch={() => {}} askHref="#ask">
      <PortalPageHeader title="Hello, Dr. Sana" aside="Tuesday 1 Dec 2026" />
      <PortalSection title="Needs your action" count={3}><Actions /></PortalSection>
      <PortalColumns
        main={
          <>
            <PortalSection title="Your projects" action={<a href="#projects">All projects</a>}>
              <ProjectSummaryCard name="Crescent Clinics website" href="#p" progress={42} pm={pm}>
                <MilestoneTiles items={milestones} />
              </ProjectSummaryCard>
            </PortalSection>
            <PortalCard style={{ padding: '4px 20px 8px' }}>
              <h2 style={{ margin: '16px 0 6px', fontSize: 16 }}>Recent updates</h2>
              <UpdatesList
                items={[
                  { id: '1', when: '30 Nov', who: 'Ali Raza', what: 'approved Home page design v2', detail: 'Clinic website · 1 of 2 approvals' },
                  { id: '2', when: '30 Nov', who: 'You', what: 'signed the social media retainer agreement', detail: 'Waiting for Coconut Studio to countersign' },
                  { id: '3', when: '29 Nov', who: 'Hina Raza', what: 'resolved your request T-0322', detail: 'Update clinic timings on Google' },
                ]}
              />
            </PortalCard>
          </>
        }
        side={
          <>
            <PortalSection title="Invoices" action={<a href="#invoices">All invoices</a>}><InvoicesCard size="desktop" /></PortalSection>
            <PortalSection title="Support" action={<a href="#support">All requests</a>}>
              <TicketCard href="#t" title="Contact form emails not arriving" meta="T-0325 · Open · Hina Raza replied 2 h ago" />
              <TicketCard href="#t" title="Update clinic timings on Google" meta="T-0322 · Resolved · please rate or reopen" needsYou />
            </PortalSection>
            <AskCard size="desktop" onAsk={() => {}} suggestions={["What do we owe?", "What's waiting for me?"]} helper="Answers come only from Crescent Clinics' own projects, files, invoices and requests, with sources." />
          </>
        }
      />
    </PortalShell>
  ),
};

export const ProjectPhone: S = {
  name: 'Project · phone',
  globals: { viewport: { value: 'phone' } },
  render: () => (
    <PortalShell brand={brand} clientName="Crescent Clinics" user={sana} nav={nav} active="projects">
      <PortalPageHeader back={<BackLink href="#projects">Projects</BackLink>} title="Crescent Clinics website" description={<>Project manager: Sara Javed · <a href="#m">Message</a></>} />
      <PortalSection title="Change requests" count="1 to decide">
        <ChangeRequestCard
          canApprove
          title="Urdu version of 6 pages"
          description="Translate and lay out Home, About, Services, Doctors, Contact and Book in Urdu, right to left, with a language switch in the menu."
          extraCost={formatMoney(180000, 'PKR', { signed: true })}
          extraTime="+6 working days"
          impact="If approved, launch moves from 8 Jan to 18 Jan 2027 and PKR 180,000 is added to the final invoice. Sent by Sara Javed on 27 Nov."
        />
        <ChangeRequestCard title="WhatsApp chat button" state="approved" decidedText="No extra cost · approved by you on 20 Nov" />
      </PortalSection>
      <PortalSection title="Milestones"><MilestoneList items={milestones} /></PortalSection>
      <PortalSection title="To-dos">
        <TodoList>
          <TodoRow title="Approve Home page design v2" meta="You · waiting since 29 Nov" mine />
          <TodoRow title="Send doctor photos (min. 1 per doctor)" meta="You · due 3 Dec" mine onToggle={() => {}} />
          <TodoRow title="Write doctor profile texts" meta="Coconut Studio · in progress" />
          <TodoRow title="Confirm Saturday timings for all clinics" meta="Ali Raza · done 30 Nov" done />
        </TodoList>
      </PortalSection>
    </PortalShell>
  ),
};

export const PayInvoice: S = {
  name: 'Pay invoice (public)',
  globals: { viewport: { value: 'phone' } },
  render: () => (
    <PublicPage
      header={<PortalHeader brand={brand} end={<a href="#pdf">Download PDF</a>} />}
      footer={<><span>Questions about this invoice? <a href="#m">Message Coconut Studio</a></span><span>See all your invoices and projects in the <a href="#portal">client portal</a>.</span></>}
    >
      <InvoiceSummaryCard eyebrow="Invoice INV-0142 for Al Noor Dental" amount="PKR 240,000" status="overdue" dueText="24 Nov 2026" description="Patient app, milestone 2: booking and reminders. Includes 16% sales tax." />
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h1 style={{ fontSize: 17, margin: 0 }}>How would you like to pay?</h1>
        <CardPayButton href="#card" subtitle="Visa, Mastercard, PayPak · secured by Safepay" />
        <BankDetails
          rows={[
            { label: 'Raast ID', value: '0300 1234567' },
            { label: 'IBAN · Meezan Bank · Coconut Studio', value: 'PK36 MEZN 0000 0012 3456 7890' },
            { label: 'Reference', value: 'INV-0142' },
          ]}
          onProof={() => {}}
          note="Coconut Studio confirms transfers within one working day. Reminders stop as soon as you upload."
        />
      </section>
    </PublicPage>
  ),
};

export const Proposal: S = {
  name: 'Quote (public)',
  globals: { viewport: { value: 'phone' } },
  render: function Quote() {
    const [migration, setMigration] = React.useState(true);
    const [care, setCare] = React.useState(false);
    const sub = 1700000 + (migration ? 150000 : 0) + (care ? 150000 : 0);
    const tax = Math.round(sub * 0.16);
    return (
      <PublicPage header={<PortalHeader brand={brand} end={<a href="#pdf" aria-label="Download this proposal as a PDF">PDF</a>} />}>
        <PortalPageHeader eyebrow="Quote Q-0087 · version 2 · for Margalla Properties" title="Website redesign" description={<span style={{ color: '#B45309', fontWeight: 600 }}>Valid until 15 Dec 2026</span>} />
        <PortalSection title="What is included">
          <LineItems items={[{ label: 'UX research and sitemap', value: '250,000' }, { label: 'UI design, 12 page templates', value: '420,000' }, { label: 'Next.js build and content editor', value: '900,000' }, { label: 'Search set-up', value: '130,000' }]} />
        </PortalSection>
        <PortalSection title="Options you can add">
          <ProposalOptionCard title="Content migration" description="Move 140 listings and 30 blog posts" price="+150,000" checked={migration} onChange={(e) => setMigration(e.target.checked)} />
          <ProposalOptionCard title="Care plan, 6 months" description="Updates, backups and 6 h of changes a month" price="+150,000" checked={care} onChange={(e) => setCare(e.target.checked)} />
        </PortalSection>
        <TotalsCard rows={[{ label: 'Subtotal', value: formatMoney(sub, 'PKR') }, { label: 'Sales tax 16%', value: formatMoney(tax, 'PKR') }]} total={{ label: 'Total', value: formatMoney(sub + tax, 'PKR') }} note="Payment: 40% deposit, 30% after design, 30% at launch." />
        <button type="button" className="cos-btn cos-btn--primary cos-btn--xl cos-btn--full">Accept quote</button>
        <button type="button" className="cos-btn cos-btn--secondary cos-btn--lg cos-btn--full">Request changes</button>
      </PublicPage>
    );
  },
};

export const Signing: S = {
  name: 'Sign contract (public)',
  globals: { viewport: { value: 'phone' } },
  render: function Sign() {
    const [signed, setSigned] = React.useState(false);
    return (
      <PublicPage
        header={<PortalHeader brand={brand} end={<button type="button" className="cos-btn cos-btn--secondary cos-btn--md" lang="ur">اردو</button>} />}
        actionBar={<StickyActionBar layout="row" status={<><strong>1 field left</strong><br />Your signature</>}><button type="button" className="cos-btn cos-btn--primary cos-btn--lg">Next field</button></StickyActionBar>}
      >
        <PortalPageHeader eyebrow="Contract CT-0031 · version 2 · for Crescent Clinics" title="Social media retainer agreement" />
        <PortalCard>
          <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>Who signs, in order</h3>
          <SignerOrder signers={[{ name: 'Dr. Sana Mir, Crescent Clinics', you: true, state: 'current' }, { name: 'Ayesha Khan, Coconut Studio', state: 'pending' }]} />
        </PortalCard>
        <TapToSign signature={signed ? 'Sana Mir' : undefined} onClick={() => setSigned(true)} />
        <SignaturePad defaultName="Sana Mir" />
        <ConsentCheckbox>I have read the contract and agree to sign it electronically. My e-signature counts the same as signing on paper.</ConsentCheckbox>
        <Callout tone="success" icon title="Signed. Thank you, Dr. Sana.">You signed the social media retainer agreement on 30 Nov 2026 at 16:12.</Callout>
        <PortalCard>
          <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>What happens next</h3>
          <StatusTimeline steps={[{ state: 'done', label: 'Sent by Coconut Studio · 27 Nov' }, { state: 'done', label: 'Signed by you · 30 Nov, 16:12' }, { state: 'waiting', label: 'Countersignature by Ayesha Khan, Coconut Studio' }]} />
        </PortalCard>
      </PublicPage>
    );
  },
};

export const Review: S = {
  name: 'Review a design (public)',
  globals: { viewport: { value: 'phone' } },
  render: () => (
    <PublicPage
      header={<PortalHeader brand={brand} end={<a href="#dl">Download</a>} />}
      actionBar={
        <StickyActionBar>
          <button type="button" className="cos-btn cos-btn--primary cos-btn--xl cos-btn--full">Approve this version</button>
          <button type="button" className="cos-btn cos-btn--secondary cos-btn--lg cos-btn--full">Ask for changes</button>
          <p className="cos-p-small" style={{ textAlign: 'center' }}>Approving tells Sara the design is final and Build can start.</p>
        </StickyActionBar>
      }
    >
      <PortalPageHeader eyebrow="Crescent Clinics website · Design milestone" title="Home page design" description="Sent by Sara Javed on 29 Nov 2026" />
      <ApprovalChips approvers={[{ name: 'Ali Raza', state: 'approved', date: '30 Nov' }, { name: 'Dr. Sana Mir', you: true, state: 'waiting' }]} rounds="Changes round 2 of 2 included" />
      <div role="img" aria-label="Home page design v2 preview" style={{ height: 260, borderRadius: 12, border: '1px solid #E4E6E1', background: '#EEF5FA' }} />
      <PortalSection title="Comments" count={3}>
        <CommentCard comment={{ id: 'c1', author: 'Ali Raza', kind: 'colleague', meta: '30 Nov, 11:20', body: 'Can the Book button be green, like our signboard?', replies: [{ id: 'r1', author: 'Sara Javed', kind: 'studio', meta: 'Coconut Studio · 30 Nov', body: 'Yes, we will match your signboard green in the build.' }] }} />
        <CommentCard comment={{ id: 'c2', author: 'Dr. Sana Mir', kind: 'self', meta: 'today, 09:05', body: 'Please show the Saturday timings too: 10:00–16:00.' }} onEdit={() => {}} onDelete={() => {}} />
        <Composer onSubmit={() => {}} />
      </PortalSection>
    </PublicPage>
  ),
};

export const ExpiredLink: S = {
  name: 'State · expired link',
  globals: { viewport: { value: 'phone' } },
  render: () => (
    <PublicPage header={<PortalHeader brand={brand} />}>
      <PortalStatusPage
        tone="warning"
        title="This link has expired"
        detail={<span>We'll send a fresh link to <strong className="cos-num">WhatsApp +92 300 ••• •418</strong></span>}
        primary={<button type="button" className="cos-btn cos-btn--primary cos-btn--lg cos-btn--full">Send me a new link</button>}
        secondary={<a href="#signin" className="cos-btn cos-btn--quiet cos-btn--lg cos-btn--full">Sign in another way</a>}
      >
        Links work for 7 days. This one was sent on 24 Nov 2026.
      </PortalStatusPage>
    </PublicPage>
  ),
};
