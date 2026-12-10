'use client';
import { useEffect, useState } from 'react';
import { Button, Checkbox, Field, FileDropzone, Input, KeyValueList, OtpInput, Select, Sheet, Textarea, useToast } from '@coconutos/ui';
import {
  ApprovalChips, BankDetails, Callout, CardPayButton, CommentCard, Composer, ConsentCheckbox, InvoiceSummaryCard, LineItems, PortalCard,
  PortalHeader, PortalPageHeader, PortalSection, PortalStatusPage, ProposalOptionCard, PublicPage, RadioCardGroup, SignaturePad, SignerOrder,
  StatusStrip, StatusTimeline, StickyActionBar, TapToSign, TotalsCard,
} from '@coconutos/ui/portal';
import { brand, pkr } from './data';
import { useProto } from './store';

const go = (r: string) => { window.location.hash = r; };
const Back = () => <a href="#/">Client portal</a>;

/* ------------------------------------------------------------------ Pay */

export function Pay({ state }: { state: '' | 'part-paid' | 'failed' | 'checking' | 'disputed' | 'paid' }) {
  const { set } = useProto();
  const toast = useToast();
  const [card, setCard] = useState(false);
  const [proof, setProof] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const part = state === 'part-paid';
  const amount = part ? 45000 : 240000;
  const num = part ? 'INV-0149' : 'INV-0142';

  if (state === 'paid') {
    return (
      <PublicPage header={<PortalHeader brand={brand} />}>
        <PortalStatusPage tone="success" title="This invoice is paid" primary={<Button variant="primary" size="lg" fullWidth onClick={() => toast.success('Receipt downloaded')}>Download receipt</Button>} secondary={<Button variant="quiet" size="lg" fullWidth onClick={() => go('/')}>Go to the client portal</Button>}>
          {num} was paid in full on 1 Dec 2026. Thank you.
        </PortalStatusPage>
      </PublicPage>
    );
  }

  const payOptions = (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }} id="pay-options">
      <h2 style={{ fontSize: 17, margin: 0 }}>How would you like to pay?</h2>
      <CardPayButton href="#" onClick={(e) => { e.preventDefault(); setCard(true); }} subtitle="Visa, Mastercard, PayPak · secured by Safepay" />
      <BankDetails
        rows={[
          { label: 'Raast ID', value: '0300 1234567' },
          { label: 'IBAN · Meezan Bank · Coconut Studio', value: 'PK36 MEZN 0000 0012 3456 7890' },
          { label: 'Reference', value: num },
        ]}
        onProof={() => setProof(true)}
        note="Coconut Studio confirms transfers within one working day. Reminders stop as soon as you upload."
      />
    </section>
  );

  return (
    <PublicPage
      header={<PortalHeader brand={brand} end={<a href="#" onClick={(e) => { e.preventDefault(); toast.success('PDF downloaded'); }}>Download PDF</a>} />}
      footer={<><span>Questions about this invoice? <a href="#/thread">Message Coconut Studio</a></span><span>See all your invoices in the <Back />.</span></>}
    >
      {state === 'disputed' && <StatusStrip tone="warning" lead="On hold while we sort out your question." action={<a href="#/thread">View</a>} />}
      {state === 'failed' && <Callout tone="danger" icon title="Payment didn't go through">Your bank declined the card. Nothing was charged. Try again or pay by bank transfer.</Callout>}
      {state === 'checking' && <Callout tone="success" icon title="Payment details received">Coconut Studio will confirm within one working day. We&apos;ll message you on WhatsApp.</Callout>}
      <InvoiceSummaryCard
        eyebrow={`Invoice ${num} for ${part ? 'Crescent Clinics' : 'Al Noor Dental'}`}
        amount={pkr(amount)}
        status={state === 'checking' ? 'checking' : state === 'disputed' ? 'disputed' : part ? 'part-paid' : 'overdue'}
        dueText={part ? '5 Dec' : '24 Nov 2026'}
        description={part ? 'Photography day, 18 Nov. What is left after your first payment.' : 'Patient app, milestone 2: booking and reminders. Includes 16% sales tax.'}
      />
      {part && (
        <PortalCard>
          <KeyValueList items={[{ label: 'Invoice total', value: pkr(85000) }, { label: 'Paid 25 Nov', value: <span style={{ color: 'var(--cos-color-accent)' }}>{pkr(-40000)}</span> }, { label: 'Left to pay', value: pkr(45000), total: true }]} />
        </PortalCard>
      )}
      {state === 'failed' && (
        <>
          <Button variant="primary" size="xl" fullWidth onClick={() => setCard(true)}>Try again</Button>
          <Button size="lg" fullWidth onClick={() => document.getElementById('pay-options')?.scrollIntoView({ behavior: 'smooth' })}>Pay by bank transfer</Button>
        </>
      )}
      {state === 'checking' && (
        <PortalCard>
          <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>What happens next</h3>
          <StatusTimeline steps={[{ state: 'done', label: 'You sent the transfer details · just now' }, { state: 'waiting', label: 'Coconut Studio checks the bank · within 1 working day' }, { state: 'todo', label: 'You get a receipt on WhatsApp' }]} />
        </PortalCard>
      )}
      {state === 'disputed' && <Button size="lg" fullWidth onClick={() => setCard(true)}>Pay anyway</Button>}
      {state !== 'checking' && state !== 'disputed' && payOptions}

      <Sheet side="bottom" open={card} onOpenChange={setCard} title={`Pay ${pkr(amount)} by card`} description="Secured by Safepay. In the real portal this is Safepay's checkout."
        footer={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
            <Button variant="primary" size="xl" fullWidth onClick={() => { setCard(false); set({ paid: true }); toast.success(`Paid ${pkr(amount)}. Receipt sent on WhatsApp.`); go('/pay/paid'); }}>Pay {pkr(amount)}</Button>
            <Button variant="quiet" size="lg" fullWidth onClick={() => { setCard(false); go('/pay/failed'); }}>Show a declined card</Button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Field label="Card number"><Input size="lg" defaultValue="4242 4242 4242 4242" inputMode="numeric" /></Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Expiry"><Input size="lg" defaultValue="08 / 28" /></Field>
            <Field label="CVC"><Input size="lg" defaultValue="123" /></Field>
          </div>
        </div>
      </Sheet>

      <Sheet side="bottom" open={proof} onOpenChange={setProof} title="Upload proof of payment" description="A screenshot of the transfer is enough."
        footer={<Button variant="primary" size="xl" fullWidth disabled={!file} onClick={() => { setProof(false); set({ proofSent: true }); go('/pay/checking'); }}>Send</Button>}
      >
        <FileDropzone onFiles={(f) => setFile(f[0] ?? null)} hint={file ? `Selected: ${file.name}` : 'Image or PDF, up to 10 MB'} height={140} />
        <Button variant="quiet" size="md" onClick={() => setFile(new File(['x'], 'transfer-screenshot.png'))} style={{ marginTop: 8 }}>Use a sample screenshot</Button>
      </Sheet>
    </PublicPage>
  );
}

/* ------------------------------------------------------------------ Quote */

export function Quote({ state }: { state: '' | 'old' | 'accepted' | 'declined' }) {
  const { set } = useProto();
  const toast = useToast();
  const [migration, setMigration] = useState(true);
  const [care, setCare] = useState(false);
  const [sheet, setSheet] = useState<'accept' | 'code' | 'changes' | 'decline' | null>(null);
  const [name, setName] = useState('Sana Mir');
  const [behalf, setBehalf] = useState(false);
  const [code, setCode] = useState('');
  const [reason, setReason] = useState<'price' | 'time' | 'other' | null>(null);
  const sub = 1_700_000 + (migration ? 150_000 : 0) + (care ? 150_000 : 0);
  const tax = Math.round(sub * 0.16);
  const header = <PortalHeader brand={brand} end={<a href="#" aria-label="Download this quote as a PDF" onClick={(e) => { e.preventDefault(); toast.success('PDF downloaded'); }}>PDF</a>} />;

  if (state === 'accepted' || state === 'declined') {
    return (
      <PublicPage header={header}>
        <PortalStatusPage
          tone={state === 'accepted' ? 'success' : 'neutral'}
          title={state === 'accepted' ? 'Quote accepted. Thank you.' : 'You declined this quote'}
          detail={state === 'accepted' ? <StatusTimeline steps={[{ state: 'done', label: 'Accepted by you · just now' }, { state: 'waiting', label: 'Sara sends the contract to sign · today' }, { state: 'todo', label: 'Deposit invoice (40%)' }]} /> : undefined}
          primary={<Button variant="primary" size="lg" fullWidth onClick={() => go(state === 'accepted' ? '/sign' : '/thread')}>{state === 'accepted' ? 'Continue to the contract' : 'Message Coconut Studio'}</Button>}
        >
          {state === 'accepted' ? 'Website redesign, version 2. Coconut Studio has been told.' : 'Coconut Studio has been told why. You can still ask for a new version.'}
        </PortalStatusPage>
      </PublicPage>
    );
  }

  return (
    <PublicPage header={header}>
      {state === 'old' && <StatusStrip tone="info" lead="This is version 1. There is a newer version." action={<a href="#/quote">See version 2</a>} />}
      <PortalPageHeader eyebrow={`Quote Q-0087 · version ${state === 'old' ? 1 : 2} · for Margalla Properties`} title="Website redesign" description={<span style={{ color: 'var(--cos-color-warning)', fontWeight: 600 }}>Valid until 15 Dec 2026</span>} />
      <PortalSection title="Overview"><p className="cos-p-meta" style={{ margin: 0 }}>A faster site for 140 listings with search, enquiry forms that reach WhatsApp, and an editor your team can use.</p></PortalSection>
      <PortalSection title="Timeline"><LineItems valueStyle="muted" items={[{ label: 'Research and sitemap', value: '2 weeks' }, { label: 'Design', value: '3 weeks' }, { label: 'Build and launch', value: '5 weeks' }]} /></PortalSection>
      <PortalSection title="What is included"><LineItems items={[{ label: 'UX research and sitemap', value: '250,000' }, { label: 'UI design, 12 page templates', value: '420,000' }, { label: 'Next.js build and content editor', value: '900,000' }, { label: 'Search set-up', value: '130,000' }]} /></PortalSection>
      <PortalSection title="Options you can add">
        <ProposalOptionCard title="Content migration" description="Move 140 listings and 30 blog posts" price="+150,000" checked={migration} onChange={(e) => setMigration(e.target.checked)} />
        <ProposalOptionCard title="Care plan, 6 months" description="Updates, backups and 6 h of changes a month" price="+150,000" checked={care} onChange={(e) => setCare(e.target.checked)} />
      </PortalSection>
      <TotalsCard rows={[{ label: 'Subtotal', value: pkr(sub) }, { label: 'Sales tax 16%', value: pkr(tax) }]} total={{ label: 'Total', value: pkr(sub + tax) }} note="Payment: 40% deposit, 30% after design, 30% at launch." />
      {state !== 'old' && (
        <>
          <Button variant="primary" size="xl" fullWidth onClick={() => setSheet('accept')}>Accept quote</Button>
          <Button size="lg" fullWidth onClick={() => setSheet('changes')}>Request changes</Button>
          <Button variant="quiet" size="lg" fullWidth onClick={() => setSheet('decline')}>Decline</Button>
        </>
      )}

      <Sheet side="bottom" open={sheet === 'accept'} onOpenChange={(o) => !o && setSheet(null)} title="Accept this quote" description={`Total ${pkr(sub + tax)}, including tax.`}
        footer={<Button variant="primary" size="xl" fullWidth disabled={!name.trim() || !behalf} onClick={() => setSheet('code')}>Continue</Button>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Full name"><Input size="lg" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Job title"><Input size="lg" defaultValue="Director" /></Field>
          <Checkbox label="I accept on behalf of Margalla Properties" checked={behalf} onCheckedChange={(v) => setBehalf(v === true)} />
        </div>
      </Sheet>
      <Sheet side="bottom" open={sheet === 'code'} onOpenChange={(o) => !o && setSheet(null)} title="Enter the code" description="For quotes over PKR 1,000,000 we check it's you. We sent a 6-digit code to WhatsApp +92 300 ••• •418. Any 6 digits work here.">
        <OtpInput value={code} onChange={setCode} autoFocus onComplete={() => { setSheet(null); set({ quote: 'accepted' }); go('/quote/accepted'); }} />
        <p className="cos-p-meta" style={{ marginTop: 12 }}>Resend in 0:42</p>
      </Sheet>
      <Sheet side="bottom" open={sheet === 'changes'} onOpenChange={(o) => !o && setSheet(null)} title="Request changes"
        footer={<Button variant="primary" size="xl" fullWidth onClick={() => { setSheet(null); toast.success('Sent. Sara will reply with a new version.'); }}>Send to Coconut Studio</Button>}>
        <Field label="What should change?"><Textarea autoGrow defaultValue="Can we split the build into two phases?" /></Field>
      </Sheet>
      <Sheet side="bottom" open={sheet === 'decline'} onOpenChange={(o) => !o && setSheet(null)} title="Decline this quote"
        footer={<Button variant="danger" size="xl" fullWidth disabled={!reason} onClick={() => { setSheet(null); set({ quote: 'declined' }); go('/quote/declined'); }}>Decline quote</Button>}>
        <RadioCardGroup legend="Why are you declining?" value={reason} onChange={setReason} options={[{ value: 'price', label: 'The price is too high' }, { value: 'time', label: 'The timing does not work' }, { value: 'other', label: 'Something else' }]} />
      </Sheet>
    </PublicPage>
  );
}

/* ------------------------------------------------------------------ Sign */

export function Sign({ state }: { state: '' | 'contract' | 'code' | 'done' | 'declined' }) {
  const { set } = useProto();
  const toast = useToast();
  const [pad, setPad] = useState(false);
  const [sig, setSig] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [draft, setDraft] = useState<string | null>('Sana Mir');
  const [decline, setDecline] = useState(false);
  const [reason, setReason] = useState<'terms' | 'person' | 'other' | null>(null);
  const [code, setCode] = useState('');
  const header = <PortalHeader brand={brand} end={<Button lang="ur" onClick={() => toast.success('اردو version opens here')}>اردو</Button>} />;
  const title = <PortalPageHeader eyebrow="Contract CT-0031 · version 2 · for Crescent Clinics" title="Social media retainer agreement" />;

  if (state === 'declined') {
    return <PublicPage header={header}><PortalStatusPage tone="neutral" title="You declined this contract" primary={<Button variant="primary" size="lg" fullWidth onClick={() => go('/thread')}>Message Coconut Studio</Button>}>Coconut Studio has been told. Nothing was signed.</PortalStatusPage></PublicPage>;
  }
  if (state === 'done') {
    return (
      <PublicPage header={header}>
        <Callout tone="success" icon title="Signed. Thank you, Dr. Sana.">You signed the social media retainer agreement on 1 Dec 2026 at 16:12.</Callout>
        <PortalCard>
          <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>What happens next</h3>
          <StatusTimeline steps={[{ state: 'done', label: 'Sent by Coconut Studio · 27 Nov' }, { state: 'done', label: 'Signed by you · 1 Dec, 16:12' }, { state: 'waiting', label: 'Countersignature by Ayesha Khan, Coconut Studio' }, { state: 'todo', label: 'Signed PDF sent to everyone' }]} />
        </PortalCard>
        <Button size="lg" fullWidth onClick={() => toast.success('PDF downloaded')}>Download your copy (PDF)</Button>
        <Button variant="quiet" size="lg" fullWidth onClick={() => go('/')}>Go to the client portal</Button>
      </PublicPage>
    );
  }
  if (state === 'code') {
    return (
      <PublicPage header={header}>
        {title}
        <PortalCard style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 17 }}>Confirm it&apos;s you</h2>
          <p className="cos-p-meta" style={{ margin: 0 }}>We sent a 6-digit code to WhatsApp <strong className="cos-num">+92 300 ••• •418</strong>. Any 6 digits work here.</p>
          <OtpInput value={code} onChange={setCode} autoFocus onComplete={() => { set({ signed: true }); go('/sign/done'); }} />
          <p className="cos-p-meta" style={{ margin: 0 }}>Resend in 0:42</p>
        </PortalCard>
      </PublicPage>
    );
  }
  if (state === 'contract') {
    return (
      <PublicPage
        header={header}
        actionBar={
          <StickyActionBar layout="row" status={sig ? <><strong>All fields done</strong><br />Ready to sign</> : <><strong>1 field left</strong><br />Your signature</>}>
            <Button variant="primary" size="lg" onClick={() => (sig ? go('/sign/code') : document.getElementById('sig-field')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))}>{sig ? 'Continue' : 'Next field'}</Button>
          </StickyActionBar>
        }
      >
        {title}
        <PortalCard className="contract">
          <h3>1. Services</h3>
          <p>Coconut Studio plans, designs and posts 12 posts a month on Instagram and Facebook for Crescent Clinics, and replies to comments on weekdays.</p>
          <h3>2. Fees</h3>
          <p>PKR 180,000 a month, invoiced on the 1st and due within 15 days. Sales tax is added at 16%.</p>
          <h3>3. Term</h3>
          <p>Six months from 1 Dec 2026. Either side can end it with 30 days&apos; notice.</p>
          <h3>4. Signatures</h3>
          <div id="sig-field"><TapToSign signature={sig ?? undefined} onClick={() => setPad(true)} /></div>
        </PortalCard>
        <Sheet side="bottom" open={pad} onOpenChange={setPad} title="Your signature"
          footer={<Button variant="primary" size="xl" fullWidth disabled={!consent || !draft} onClick={() => { setSig(draft); setPad(false); }}>Use this signature</Button>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <SignaturePad defaultName="Sana Mir" onChange={(v) => setDraft(v ? (v.mode === 'type' ? v.text : 'Sana Mir') : null)} />
            <ConsentCheckbox checked={consent} onChange={(e) => setConsent(e.target.checked)}>I agree to sign electronically. My e-signature counts the same as signing on paper.</ConsentCheckbox>
          </div>
        </Sheet>
      </PublicPage>
    );
  }
  return (
    <PublicPage header={header}>
      {title}
      <PortalCard>
        <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>In short</h3>
        <KeyValueList layout="stacked" items={[{ label: 'What', value: '12 posts a month, comment replies on weekdays' }, { label: 'Fee', value: 'PKR 180,000 a month + 16% tax' }, { label: 'Term', value: '6 months from 1 Dec 2026, 30 days’ notice' }]} />
      </PortalCard>
      <PortalCard>
        <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>Who signs, in order</h3>
        <SignerOrder signers={[{ name: 'Dr. Sana Mir, Crescent Clinics', you: true, state: 'current' }, { name: 'Ayesha Khan, Coconut Studio', state: 'pending' }]} />
      </PortalCard>
      <Button variant="primary" size="xl" fullWidth onClick={() => go('/sign/contract')}>Start signing</Button>
      <Button size="lg" fullWidth onClick={() => go('/sign/contract')}>Read full contract</Button>
      <Button variant="quiet" size="lg" fullWidth onClick={() => setDecline(true)}>Decline</Button>
      <Sheet side="bottom" open={decline} onOpenChange={setDecline} title="Decline this contract"
        footer={<Button variant="danger" size="xl" fullWidth disabled={!reason} onClick={() => { setDecline(false); go('/sign/declined'); }}>Decline contract</Button>}>
        <RadioCardGroup legend="Why are you declining?" value={reason} onChange={setReason} options={[{ value: 'terms', label: 'I want to change the terms' }, { value: 'person', label: "I'm not the right person to sign" }, { value: 'other', label: 'Something else' }]} />
      </Sheet>
    </PublicPage>
  );
}

/* ------------------------------------------------------------------ Review */

export function Review({ state }: { state: '' | 'approved' }) {
  const { s, set, user } = useProto();
  const toast = useToast();
  const [changes, setChanges] = useState(false);
  const [version, setVersion] = useState('2');
  const header = <PortalHeader brand={brand} end={<a href="#" onClick={(e) => { e.preventDefault(); toast.success('Design downloaded'); }}>Download</a>} />;

  if (state === 'approved') {
    return (
      <PublicPage header={header}>
        <Callout tone="success" icon title="Approved. Thank you.">Sara has been told. Build starts on 2 Dec.</Callout>
        <PortalCard>
          <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>What happens next</h3>
          <StatusTimeline steps={[{ state: 'done', label: 'Approved by Ali Raza · 30 Nov' }, { state: 'done', label: 'Approved by you · just now' }, { state: 'waiting', label: 'Build starts · 2 Dec' }]} />
        </PortalCard>
        <Button variant="primary" size="lg" fullWidth onClick={() => go('/')}>Back to the client portal</Button>
      </PublicPage>
    );
  }

  return (
    <PublicPage
      header={header}
      actionBar={
        user.isAdmin ? (
          <StickyActionBar>
            <Button variant="primary" size="xl" fullWidth disabled={s.designApproved} onClick={() => { set({ designApproved: true }); go('/review/approved'); }}>Approve this version</Button>
            <Button size="lg" fullWidth onClick={() => setChanges(true)}>Ask for changes</Button>
            <p className="cos-p-small" style={{ textAlign: 'center', margin: 0 }}>Approving tells Sara the design is final and Build can start.</p>
          </StickyActionBar>
        ) : (
          <StickyActionBar>
            <Button variant="primary" size="xl" fullWidth onClick={() => toast.success('We asked Dr. Sana Mir to approve.')}>Ask Dr. Sana (Client Admin) to approve</Button>
          </StickyActionBar>
        )
      }
    >
      <PortalPageHeader eyebrow="Crescent Clinics website · Design milestone" title="Home page design" description="Sent by Sara Javed on 29 Nov 2026" />
      <Field label="Version" hideLabel>
        <Select size="lg" value={version} onValueChange={setVersion} options={[{ value: '2', label: 'Version 2 · 29 Nov (latest)' }, { value: '1', label: 'Version 1 · 21 Nov' }]} />
      </Field>
      <ApprovalChips approvers={[{ name: 'Ali Raza', state: 'approved', date: '30 Nov' }, { name: 'Dr. Sana Mir', you: user.isAdmin, state: s.changesAsked ? 'changes' : 'waiting' }]} rounds="Changes round 2 of 2 included" />
      {!user.isAdmin && <Callout tone="neutral">You can comment. Only Dr. Sana Mir (Client Admin) can approve.</Callout>}
      <DesignPreview v={version} />
      <PortalSection title="Comments" count={2 + s.comments.length}>
        <CommentCard comment={{ id: 'c1', author: 'Ali Raza', kind: user.isAdmin ? 'colleague' : 'self', meta: '30 Nov, 11:20', body: 'Can the Book button be green, like our signboard?', replies: [{ id: 'r1', author: 'Sara Javed', kind: 'studio', meta: 'Coconut Studio · 30 Nov', body: 'Yes, we will match your signboard green in the build.' }] }} />
        <CommentCard comment={{ id: 'c2', author: 'Dr. Sana Mir', kind: user.isAdmin ? 'self' : 'colleague', meta: 'today, 09:05', body: 'Please show the Saturday timings too: 10:00–16:00.' }} />
        {s.comments.map((c) => <CommentCard key={c.id} comment={{ id: c.id, author: user.name, kind: 'self', meta: 'just now', body: c.body }} onDelete={() => set({ comments: s.comments.filter((x) => x.id !== c.id) })} />)}
        <Composer onSubmit={(body) => set({ comments: [...s.comments, { id: String(Date.now()), body }] })} />
      </PortalSection>
      <Sheet side="bottom" open={changes} onOpenChange={setChanges} title="Ask for changes"
        footer={<Button variant="primary" size="xl" fullWidth onClick={() => { setChanges(false); set({ changesAsked: true }); toast.success('Sent to Sara. You will get version 3.'); }}>Send to Sara</Button>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Callout tone="warning" title="This would be changes round 3">Your plan includes 2 rounds. Sara will tell you the cost before starting.</Callout>
          <Field label="What should change?"><Textarea autoGrow placeholder="Be as specific as you can" /></Field>
        </div>
      </Sheet>
    </PublicPage>
  );
}

function DesignPreview({ v }: { v: string }) {
  return (
    <div role="img" aria-label={`Home page design version ${v}`} className="proto-design">
      <div className="proto-design__nav"><span /><i /><i /><i /><b>{v === '2' ? 'Book' : 'Call'}</b></div>
      <div className="proto-design__hero"><strong>Care for the whole family</strong><span>4 clinics in Islamabad · open Saturdays</span><b>Book a visit</b></div>
      <div className="proto-design__cards"><span /><span /><span /></div>
    </div>
  );
}

/* ------------------------------------------------------------------ Sign in */

export function SignIn({ state }: { state: '' | 'code' | 'expired' }) {
  const toast = useToast();
  const [id, setId] = useState('0300 1234418');
  const [code, setCode] = useState('');
  const [left, setLeft] = useState(42);
  useEffect(() => {
    if (state !== 'code') return;
    const t = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(t);
  }, [state]);

  if (state === 'expired') {
    return (
      <PublicPage header={<PortalHeader brand={brand} />}>
        <PortalStatusPage
          tone="warning"
          title="This link has expired"
          detail={<span>We&apos;ll send a fresh link to <strong className="cos-num">WhatsApp +92 300 ••• •418</strong></span>}
          primary={<Button variant="primary" size="lg" fullWidth onClick={() => { toast.success('New link sent on WhatsApp'); go('/signin/code'); }}>Send me a new link</Button>}
          secondary={<Button variant="quiet" size="lg" fullWidth onClick={() => go('/signin')}>Sign in another way</Button>}
        >
          Links work for 7 days. This one was sent on 24 Nov 2026.
        </PortalStatusPage>
      </PublicPage>
    );
  }
  return (
    <PublicPage header={<PortalHeader brand={brand} />}>
      <PortalPageHeader title={state === 'code' ? 'Enter your code' : 'Sign in'} description={state === 'code' ? <>We sent a 6-digit code to WhatsApp <strong className="cos-num">+92 300 ••• •418</strong>. Any 6 digits work here.</> : "Coconut Studio's client portal for Crescent Clinics. No password: we send you a link."} />
      {state === 'code' ? (
        <PortalCard style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <OtpInput value={code} onChange={setCode} autoFocus onComplete={() => go('/')} />
          {left > 0 ? <p className="cos-p-meta cos-num" style={{ margin: 0 }}>Resend in 0:{String(left).padStart(2, '0')}</p> : <Button variant="quiet" onClick={() => setLeft(42)}>Resend code</Button>}
        </PortalCard>
      ) : (
        <>
          <Field label="Email or WhatsApp number"><Input size="lg" value={id} onChange={(e) => setId(e.target.value)} inputMode="email" /></Field>
          <Button variant="primary" size="xl" fullWidth disabled={!id.trim()} onClick={() => go('/signin/code')}>Send me a link</Button>
          <p className="cos-p-meta" style={{ textAlign: 'center' }}>Not working? <a href="#/expired">See an expired link</a></p>
        </>
      )}
    </PublicPage>
  );
}
