'use client';
import { useState } from 'react';
import { Button, formatMoney } from '@coconutos/ui';
import { LineItems, PortalHeader, PortalPageHeader, PortalSection, ProposalOptionCard, PublicPage, TotalsCard } from '@coconutos/ui/portal';

export default function QuotePage() {
  const [migration, setMigration] = useState(true);
  const [care, setCare] = useState(false);
  const sub = 1_700_000 + (migration ? 150_000 : 0) + (care ? 150_000 : 0);
  const tax = Math.round(sub * 0.16);
  return (
    <PublicPage header={<PortalHeader brand={{ name: 'Coconut Studio' }} end={<a href="#pdf" aria-label="Download this quote as a PDF">PDF</a>} />}>
      <PortalPageHeader eyebrow="Quote Q-0087 · version 2 · for Margalla Properties" title="Website redesign" description={<span style={{ color: 'var(--cos-color-warning)', fontWeight: 600 }}>Valid until 15 Dec 2026</span>} />
      <PortalSection title="What is included">
        <LineItems items={[{ label: 'UX research and sitemap', value: '250,000' }, { label: 'UI design, 12 page templates', value: '420,000' }, { label: 'Next.js build and content editor', value: '900,000' }, { label: 'Search set-up', value: '130,000' }]} />
      </PortalSection>
      <PortalSection title="Options you can add">
        <ProposalOptionCard title="Content migration" description="Move 140 listings and 30 blog posts" price="+150,000" checked={migration} onChange={(e) => setMigration(e.target.checked)} />
        <ProposalOptionCard title="Care plan, 6 months" description="Updates, backups and 6 h of changes a month" price="+150,000" checked={care} onChange={(e) => setCare(e.target.checked)} />
      </PortalSection>
      <TotalsCard rows={[{ label: 'Subtotal', value: formatMoney(sub, 'PKR') }, { label: 'Sales tax 16%', value: formatMoney(tax, 'PKR') }]} total={{ label: 'Total', value: formatMoney(sub + tax, 'PKR') }} note="Payment: 40% deposit, 30% after design, 30% at launch." />
      <Button variant="primary" size="xl" fullWidth>Accept quote</Button>
      <Button size="lg" fullWidth>Request changes</Button>
    </PublicPage>
  );
}
