'use client';
import { useState } from 'react';
import { Field, OtpInput } from '@coconutos/ui';

export default function OtpInputDemo() {
  const [code, setCode] = useState('');
  const [done, setDone] = useState<string | null>(null);
  return (
    <div className="demo-form">
      <Field label="Enter the code" hint={done ? `Checking ${done}…` : 'We sent a 6-digit code on WhatsApp to +92 333 ••• •271.'}>
        <OtpInput value={code} onChange={setCode} onComplete={setDone} />
      </Field>
    </div>
  );
}
