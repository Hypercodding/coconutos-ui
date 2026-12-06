'use client';
import { Field, Input } from '@coconutos/ui';

export default function FieldDemo() {
  return (
    <div className="demo-form">
      <Field label="Client name" hint="As it should appear on invoices." required>
        <Input placeholder="Crescent Clinics" />
      </Field>
      <Field label="Email" error="Enter a valid email address.">
        <Input type="email" defaultValue="sana@" />
      </Field>
      <Field label="Discount" warning="Above the 15% you can give without approval.">
        <Input defaultValue="20" suffix="%" />
      </Field>
      <Field label="Reference" optional counter="7 / 40">
        <Input defaultValue="PO-2291" />
      </Field>
    </div>
  );
}
