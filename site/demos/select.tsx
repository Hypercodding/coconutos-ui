'use client';
import { Field, Select } from '@coconutos/ui';

export default function SelectDemo() {
  return (
    <div className="demo-form">
      <Field label="Payment terms">
        <Select
          defaultValue="15"
          options={[
            { value: '0', label: 'Due on receipt' },
            { value: '15', label: 'Net 15', description: 'Due 15 days after the invoice date' },
            { value: '30', label: 'Net 30' },
          ]}
        />
      </Field>
      <Field label="Tax">
        <Select
          placeholder="Choose a tax rate"
          options={[
            { label: 'Pakistan', options: [{ value: 'pk-16', label: 'Sales tax', meta: '16%' }, { value: 'pk-0', label: 'Exempt', meta: '0%' }] },
            { label: 'UAE', options: [{ value: 'ae-5', label: 'VAT', meta: '5%' }] },
          ]}
        />
      </Field>
      <Field label="Currency" hint="Set in workspace settings.">
        <Select locked defaultValue="pkr" options={[{ value: 'pkr', label: 'PKR · Pakistani rupee' }]} />
      </Field>
    </div>
  );
}
