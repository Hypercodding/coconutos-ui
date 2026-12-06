'use client';
import { Card, CardHeader, FactTile, KeyValueList, formatMoney } from '@coconutos/ui';

export default function CardDemo() {
  return (
    <div className="demo-grid">
      <Card>
        <CardHeader title="Invoice" action={<a href="#">Edit</a>} />
        <KeyValueList
          items={[
            { label: 'Subtotal', value: formatMoney(206897, 'PKR') },
            { label: 'Sales tax 16%', value: formatMoney(33103, 'PKR') },
            { label: 'Total', value: formatMoney(240000, 'PKR'), total: true },
          ]}
        />
      </Card>
      <Card>
        <CardHeader title="Waiting on you" count={3} countTone="warning" />
        <div className="demo-row">
          <FactTile label="Extra cost" value="+PKR 180,000" />
          <FactTile label="Extra time" value="+6 days" />
        </div>
      </Card>
    </div>
  );
}
