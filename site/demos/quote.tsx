'use client';
import { useState } from 'react';
import { formatMoney } from '@coconutos/ui';
import { LineItems, ProposalOptionCard, TotalsCard } from '@coconutos/ui/portal';

export default function QuoteDemo() {
  const [migration, setMigration] = useState(true);
  const [care, setCare] = useState(false);
  const sub = 1_700_000 + (migration ? 150_000 : 0) + (care ? 150_000 : 0);
  const tax = Math.round(sub * 0.16);
  return (
    <div className="demo-stack" style={{ maxWidth: 420 }}>
      <LineItems items={[{ label: 'UX research and sitemap', value: '250,000' }, { label: 'UI design, 12 templates', value: '420,000' }, { label: 'Build and content editor', value: '1,030,000' }]} />
      <ProposalOptionCard title="Content migration" description="Move 140 listings and 30 blog posts" price="+150,000" checked={migration} onChange={(e) => setMigration(e.target.checked)} />
      <ProposalOptionCard title="Care plan, 6 months" description="Updates, backups and 6 h of changes a month" price="+150,000" checked={care} onChange={(e) => setCare(e.target.checked)} />
      <TotalsCard
        rows={[{ label: 'Subtotal', value: formatMoney(sub, 'PKR') }, { label: 'Sales tax 16%', value: formatMoney(tax, 'PKR') }]}
        total={{ label: 'Total', value: formatMoney(sub + tax, 'PKR') }}
        note="Payment: 40% deposit, 30% after design, 30% at launch."
      />
    </div>
  );
}
