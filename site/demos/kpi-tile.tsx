'use client';
import { KpiTile } from '@coconutos/ui';

export default function KpiTileDemo() {
  return (
    <div className="demo-grid">
      <KpiTile label="Owed to you" value="PKR 4.8M" delta="12%" up good={false} note="14 invoices" spark={[3, 4, 3.6, 4.2, 4.8]} />
      <KpiTile label="Paid this month" value="PKR 2.31M" delta="8%" up good tone="good" />
      <KpiTile label="Overdue" value="PKR 612K" pill="3 invoices" tone="danger" />
      <KpiTile label="Collection rate" value="86%" progress={86} />
    </div>
  );
}
