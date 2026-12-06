'use client';
import { useState } from 'react';
import { Field, MoneyInput, formatMoney } from '@coconutos/ui';

export default function MoneyInputDemo() {
  const [amount, setAmount] = useState<number | null>(240000);
  return (
    <div className="demo-form">
      <Field label="Amount" hint={amount != null ? `Reads as ${formatMoney(amount, 'PKR')}` : 'Type an amount'}>
        <MoneyInput currency="PKR" value={amount} onValueChange={setAmount} />
      </Field>
      <Field label="Amount in dirhams">
        <MoneyInput currency="AED" decimals={2} defaultValue={12600.5} />
      </Field>
    </div>
  );
}
