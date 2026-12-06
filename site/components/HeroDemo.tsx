'use client';
import { useState } from 'react';
import { Send } from 'lucide-react';
import { Badge, Button, Card, CardHeader, Field, KeyValueList, MoneyInput, useToast } from '@coconutos/ui';
import { formatMoney } from '@coconutos/ui/format';

export function HeroDemo() {
  const toast = useToast();
  const [amount, setAmount] = useState<number | null>(240000);
  const sub = amount ?? 0;
  const tax = Math.round(sub * 0.16);
  return (
    <Card className="hero-card">
      <CardHeader title="New invoice" action={<Badge tone="warning">Draft</Badge>} />
      <Field label="Amount before tax" hint="Al Noor Dental · due 15 Dec 2026">
        <MoneyInput currency="PKR" value={amount} onValueChange={setAmount} />
      </Field>
      <KeyValueList
        items={[
          { label: 'Subtotal', value: formatMoney(sub, 'PKR') },
          { label: 'Sales tax 16%', value: formatMoney(tax, 'PKR') },
          { label: 'Total', value: formatMoney(sub + tax, 'PKR'), total: true },
        ]}
      />
      <Button variant="primary" leadingIcon={<Send />} fullWidth onClick={() => toast.success(`Sent ${formatMoney(sub + tax, 'PKR')} to Al Noor Dental`)}>
        Send on WhatsApp
      </Button>
    </Card>
  );
}
