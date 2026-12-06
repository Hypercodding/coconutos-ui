'use client';
import { useMemo, useState } from 'react';
import { Field, Input, Select } from '@coconutos/ui';
import { formatDate, formatDue, formatLongDate, formatMoney, formatPhone, formatTime, maskPhone } from '@coconutos/ui/format';

const CURRENCIES = ['PKR', 'AED', 'SAR', 'USD', 'GBP', 'EUR'].map((c) => ({ value: c, label: c }));

export function FormatPlayground() {
  const [amount, setAmount] = useState('240000');
  const [currency, setCurrency] = useState('PKR');
  const [date, setDate] = useState('2026-12-15T16:12');
  const [phone, setPhone] = useState('+923001234418');

  const n = Number(amount.replace(/,/g, ''));
  const d = new Date(date);
  const okN = amount.trim() !== '' && Number.isFinite(n);
  const okD = !Number.isNaN(d.getTime());

  const rows = useMemo(() => {
    const r: Array<[string, string]> = [];
    if (okN) {
      r.push([`formatMoney(${n}, '${currency}')`, formatMoney(n, currency)]);
      r.push([`formatMoney(${-n}, '${currency}')`, formatMoney(-n, currency)]);
      r.push([`formatMoney(${n}, '${currency}', { signed: true })`, formatMoney(n, currency, { signed: true })]);
      r.push([`formatMoney(${n}, '${currency}', { compact: true })`, formatMoney(n, currency, { compact: true })]);
    }
    if (okD) {
      r.push(['formatDate(d)', formatDate(d)]);
      r.push(["formatDate(d, { year: 'auto' })", formatDate(d, { year: 'auto' })]);
      r.push(['formatTime(d)', formatTime(d)]);
      r.push(['formatLongDate(d)', formatLongDate(d)]);
      r.push(['formatDue(d)', formatDue(d)]);
    }
    if (/^\+\d{8,15}$/.test(phone)) {
      r.push(['formatPhone(phone)', formatPhone(phone)]);
      r.push(['maskPhone(phone)', maskPhone(phone)]);
    }
    return r;
  }, [n, okN, currency, d, okD, phone]);

  return (
    <div className="playground">
      <div className="playground__inputs">
        <Field label="Amount" error={okN ? undefined : 'Type a number'}>
          <Input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" />
        </Field>
        <Field label="Currency">
          <Select value={currency} onValueChange={setCurrency} options={CURRENCIES} />
        </Field>
        <Field label="Date and time">
          <Input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Phone (E.164)" hint="Like +923001234418">
          <Input value={phone} onChange={(e) => setPhone(e.target.value.trim())} />
        </Field>
      </div>
      <div className="table-wrap" aria-live="polite">
        <table>
          <thead><tr><th>Call</th><th>Result</th></tr></thead>
          <tbody>
            {rows.map(([call, out]) => (
              <tr key={call}><td><code>{call}</code></td><td className="cos-num"><strong>{out}</strong></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
