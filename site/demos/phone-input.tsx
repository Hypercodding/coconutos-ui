'use client';
import { useState } from 'react';
import { Field, PhoneInput } from '@coconutos/ui';

export default function PhoneInputDemo() {
  const [phone, setPhone] = useState('300 1234567');
  return (
    <div className="demo-form">
      <Field label="WhatsApp number" hint="We send invoices and reminders here.">
        <PhoneInput value={phone} onChange={(e) => setPhone(e.target.value)} onWhatsApp />
      </Field>
      <Field label="Office phone" optional>
        <PhoneInput country="AE" />
      </Field>
    </div>
  );
}
