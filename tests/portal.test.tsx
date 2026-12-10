import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { renderUI } from './utils';
import {
  ActionCard,
  ApprovalChips,
  AskCard,
  BankDetails,
  Callout,
  ChangeRequestCard,
  CommentCard,
  Composer,
  CopyRow,
  DocumentHeader,
  FilterPills,
  InvoiceCard,
  InvoiceSummaryCard,
  MilestoneList,
  PortalSection,
  PortalShell,
  PortalStatusPage,
  ProjectSummaryCard,
  ProposalOptionCard,
  RadioCardGroup,
  RatingScale,
  SignaturePad,
  SignerOrder,
  StatusTimeline,
  TodoList,
  TodoRow,
  TotalsCard,
  invoiceStatusLabel,
  portalNav,
  agencyColor,
  textOnAgencyColor,
} from '../src/portal';

const brand = { name: 'Coconut Studio' };
const admin = { name: 'Dr. Sana Mir', initials: 'SM', role: 'Client Admin', isAdmin: true };

describe('PortalShell', () => {
  it('shows the agency brand, client line, tabs with the current page, and passes axe', async () => {
    const { container } = renderUI(
      <PortalShell brand={brand} clientName="Crescent Clinics" user={admin} nav={portalNav((k) => `/portal/${k}`)} active="home" askHref="/portal/ask" onSearch={() => {}}>
        <PortalSection title="Needs your action" count={3}>
          <ActionCard title="Approve Home page design v2" meta="Website · sent 29 Nov" due="Due 3 Dec" ctaLabel="Review" ctaVariant="primary" href="/r/abc" />
        </PortalSection>
      </PortalShell>,
    );
    expect(screen.getAllByText('Coconut Studio').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Client portal · Crescent Clinics').length).toBeGreaterThan(0);
    const homeLinks = screen.getAllByRole('link', { name: 'Home' });
    expect(homeLinks.every((l) => l.getAttribute('aria-current') === 'page')).toBe(true);
    expect(screen.getByRole('link', { name: 'Your account: Dr. Sana Mir' })).toHaveAttribute('href', '#');
    expect(screen.getByRole('link', { name: /approve home page design v2/i })).toHaveAttribute('href', '/r/abc');
    // jsdom applies no CSS, so the phone header/tab bar and the desktop header are both "visible" here.
    // In a browser one set is display:none at every width, so the duplicate-landmark rules don't apply.
    const results = await axe(container, { rules: { 'landmark-no-duplicate-banner': { enabled: false }, 'landmark-unique': { enabled: false } } });
    expect(results).toHaveNoViolations();
  });
});

describe('Work', () => {
  it('project card reads progress out', () => {
    renderUI(<ProjectSummaryCard name="Clinic website" progress={42} summary="Now: Design" pm={{ name: 'Sara Javed', role: 'Project manager', whatsappHref: 'https://wa.me/923001234567' }} />);
    expect(screen.getByRole('img', { name: '42% done' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Message Sara Javed on WhatsApp' })).toBeInTheDocument();
  });
  it('milestones and to-dos', async () => {
    const onToggle = vi.fn();
    renderUI(
      <>
        <MilestoneList items={[{ name: 'Design', date: 'Planned 28 Nov', status: 'Waiting for you', tone: 'warning' }]} />
        <TodoList>
          <TodoRow title="Send doctor photos" meta="You · due 3 Dec" mine onToggle={onToggle} />
          <TodoRow title="Confirm timings" meta="Ali Raza · done 30 Nov" done />
        </TodoList>
      </>,
    );
    expect(screen.getByText('Waiting for you')).toHaveClass('cos-p-pill--warning');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Send doctor photos' }));
    expect(onToggle).toHaveBeenCalledWith(true);
    expect(screen.getByRole('img', { name: 'Done' })).toBeInTheDocument();
  });
  it('change request hides decisions without the approve right', () => {
    const { rerender } = renderUI(<ChangeRequestCard title="Urdu version" extraCost="+PKR 180,000" extraTime="+6 working days" canApprove />);
    expect(screen.getByRole('button', { name: 'Approve change' })).toBeInTheDocument();
    expect(screen.getByText('Your decision')).toBeInTheDocument();
    rerender(<ChangeRequestCard title="Urdu version" />);
    expect(screen.queryByRole('button', { name: 'Approve change' })).toBeNull();
  });
  it('filter pills are toggle buttons', async () => {
    const onChange = vi.fn();
    renderUI(<FilterPills options={[{ value: 'all', label: 'All', count: 5 }, { value: 'pay', label: 'To pay', count: 2 }]} value="all" onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'All · 5' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'To pay · 2' }));
    expect(onChange).toHaveBeenCalledWith('pay');
  });
});

describe('Money', () => {
  it('uses client wording for invoice states', () => {
    expect(invoiceStatusLabel('overdue', '24 Nov 2026')).toBe('Was due 24 Nov 2026');
    expect(invoiceStatusLabel('part-paid', '5 Dec')).toBe('Part paid · due 5 Dec');
    expect(invoiceStatusLabel('checking')).toBe('Being checked');
  });
  it('summary card and invoice card', () => {
    renderUI(
      <>
        <InvoiceSummaryCard eyebrow="Invoice INV-0142 for Al Noor Dental" amount="PKR 240,000" status="overdue" dueText="24 Nov 2026" />
        <InvoiceCard title="Retainer, December" number="INV-0152" amount="PKR 180,000" status="due" dueText="16 Dec" canPay />
        <InvoiceCard title="Photography day" number="INV-0149" amount="PKR 45,000" status="part-paid" askToPay={<span>Ask Dr. Sana to pay</span>} />
      </>,
    );
    expect(screen.getByText('Was due 24 Nov 2026')).toHaveClass('cos-p-pill--danger', 'cos-p-pill--strong');
    expect(screen.getByRole('button', { name: 'Pay PKR 180,000' })).toBeInTheDocument();
    expect(screen.getByText('Ask Dr. Sana to pay')).toBeInTheDocument();
  });
  it('copies bank details without spaces', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    renderUI(<CopyRow label="IBAN" value="PK36 MEZN 0000 0012 3456 7890" />);
    await user.click(screen.getByRole('button', { name: 'Copy IBAN' }));
    expect(writeText).toHaveBeenCalledWith('PK36MEZN0000001234567890');
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });
  it('bank block, totals and options', async () => {
    const onProof = vi.fn();
    const { container } = renderUI(
      <>
        <BankDetails rows={[{ label: 'Raast ID', value: '0300 1234567' }, { label: 'Reference', value: 'INV-0142' }]} onProof={onProof} />
        <ProposalOptionCard title="Content migration" description="Move 140 listings" price="+150,000" defaultChecked />
        <TotalsCard rows={[{ label: 'Subtotal', value: 'PKR 1,850,000' }, { label: 'Sales tax 16%', value: 'PKR 296,000' }]} total={{ label: 'Total', value: 'PKR 2,146,000' }} />
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: "I've paid: upload proof" }));
    expect(onProof).toHaveBeenCalled();
    expect(screen.getByRole('checkbox', { name: /content migration/i })).toBeChecked();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Sign and review', () => {
  it('signer order, timeline and approval chips', async () => {
    const { container } = renderUI(
      <>
        <SignerOrder signers={[{ name: 'Dr. Sana Mir, Crescent Clinics', you: true, state: 'current' }, { name: 'Ayesha Khan, Coconut Studio', state: 'pending' }]} />
        <StatusTimeline steps={[{ state: 'done', label: 'Signed by you' }, { state: 'waiting', label: 'Countersignature' }]} />
        <ApprovalChips approvers={[{ name: 'Ali Raza', state: 'approved', date: '30 Nov' }, { name: 'Dr. Sana Mir', you: true, state: 'waiting' }]} rounds="Changes round 2 of 2 included" />
      </>,
    );
    expect(screen.getByText(/\(you\)/)).toBeInTheDocument();
    expect(screen.getByText('Ali Raza approved · 30 Nov')).toBeInTheDocument();
    expect(screen.getByText('You: waiting')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('signature pad: typed signature reports a value; tabs switch', async () => {
    const onChange = vi.fn();
    renderUI(<SignaturePad defaultName="Sana Mir" onChange={onChange} />);
    expect(onChange).toHaveBeenLastCalledWith({ mode: 'type', text: 'Sana Mir' });
    await userEvent.click(screen.getByRole('tab', { name: 'Draw' }));
    expect(screen.getByRole('img', { name: 'Draw your signature here' })).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
  it('radio cards mark the selected one', async () => {
    function Demo() {
      const [v, setV] = React.useState<'price' | 'hold' | null>('hold');
      return <RadioCardGroup legend="Reason (optional)" options={[{ value: 'price', label: 'Price is too high' }, { value: 'hold', label: 'Project is on hold' }]} value={v} onChange={setV} />;
    }
    renderUI(<Demo />);
    expect(screen.getByRole('radio', { name: 'Project is on hold' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: 'Price is too high' }));
    expect(screen.getByRole('radio', { name: 'Price is too high' })).toBeChecked();
    expect(screen.getByRole('group', { name: 'Reason (optional)' })).toBeInTheDocument();
  });
  it('callouts use live regions by tone', () => {
    renderUI(
      <>
        <Callout tone="danger" title="Payment didn't go through" />
        <Callout tone="success" title="Payment details received" />
      </>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent("Payment didn't go through");
    expect(screen.getByRole('status')).toHaveTextContent('Payment details received');
  });
});

describe('Talk', () => {
  it('comment with reply and own actions', async () => {
    const onDelete = vi.fn();
    renderUI(
      <CommentCard
        onDelete={onDelete}
        comment={{ id: 'c1', author: 'Dr. Sana Mir', kind: 'self', meta: 'today, 09:05', body: 'Please show the Saturday timings too.', replies: [{ id: 'r1', author: 'Sara Javed', kind: 'studio', meta: 'Coconut Studio · 30 Nov', body: 'Yes.' }] }}
      />,
    );
    expect(screen.getByText('You')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith('c1');
  });
  it('composer posts trimmed text and clears', async () => {
    const onSubmit = vi.fn();
    renderUI(<Composer onSubmit={onSubmit} />);
    const box = screen.getByRole('textbox', { name: 'Add a comment' });
    expect(screen.getByRole('button', { name: 'Post' })).toBeDisabled();
    await userEvent.type(box, '  Looks good  ');
    await userEvent.click(screen.getByRole('button', { name: 'Post' }));
    expect(onSubmit).toHaveBeenCalledWith('Looks good');
    expect(box).toHaveValue('');
  });
  it('ask card submits a suggestion; rating is pressable', async () => {
    const onAsk = vi.fn();
    const onRate = vi.fn();
    renderUI(
      <>
        <AskCard onAsk={onAsk} suggestions={['What do we owe?']} size="desktop" />
        <RatingScale value={null} onChange={onRate} />
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'What do we owe?' }));
    expect(onAsk).toHaveBeenCalledWith('What do we owe?');
    await userEvent.click(screen.getByRole('button', { name: '5 of 5, excellent' }));
    expect(onRate).toHaveBeenCalledWith(5);
  });
  it('status page has a heading and one next step', async () => {
    const { container } = renderUI(<PortalStatusPage tone="warning" title="This link has expired" primary={<button type="button">Send me a new link</button>} />);
    expect(screen.getByRole('heading', { name: 'This link has expired' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('agency colour', () => {
  it('only accepts #RRGGBB', () => {
    expect(agencyColor('#1e3a5f')).toBe('#1E3A5F');
    expect(agencyColor('navy')).toBeUndefined();
    expect(agencyColor('#fff')).toBeUndefined();
  });

  it('picks ink or white for the letter, whichever reads better', () => {
    expect(textOnAgencyColor('#F2C94C')).toBe('#0B0B0A');
    expect(textOnAgencyColor('#1E3A5F')).toBe('#FFFFFF');
  });

  it('colours the letter tile and the document band, and nothing else', () => {
    const tinted = { name: 'Coconut Studio', color: '#8B1E3F' };
    const { container } = renderUI(
      <PortalShell brand={tinted} clientName="Al Noor Dental" user={admin} nav={portalNav((k) => `/${k}`)} active="home">
        <DocumentHeader brand={tinted} title="Invoice" number="INV-0142" meta="Issued 1 Dec 2026" />
        <button type="button">Pay invoice</button>
        <a href="/x">Open project</a>
      </PortalShell>,
    );
    const colored = Array.from(container.querySelectorAll<HTMLElement>('[style]')).filter((el) => /139, 30, 63|8b1e3f/i.test(el.getAttribute('style') ?? ''));
    expect(colored.length).toBeGreaterThan(0);
    for (const el of colored) expect(el.matches('.cos-p-logo, .cos-p-doc__band')).toBe(true);
    for (const el of container.querySelectorAll('button, a')) expect(el.getAttribute('style') ?? '').not.toMatch(/139, 30, 63|8b1e3f/i);
  });

  it('falls back to ink when no colour is set', () => {
    const { container } = renderUI(<DocumentHeader brand={brand} title="Quote" number="Q-0031" />);
    expect(container.querySelector('.cos-p-doc__band')?.getAttribute('style')).toBeNull();
    expect(screen.getByText('Q-0031')).toBeTruthy();
  });
});
