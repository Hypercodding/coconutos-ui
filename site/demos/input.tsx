'use client';
import { AtSign } from 'lucide-react';
import { Field, Input, PasswordInput, SearchInput, Textarea } from '@coconutos/ui';

export default function InputDemo() {
  return (
    <div className="demo-form">
      <Field label="Website">
        <Input prefix="https://" placeholder="crescentclinics.pk" />
      </Field>
      <Field label="Email">
        <Input leadingIcon={<AtSign />} placeholder="name@company.com" />
      </Field>
      <Field label="Password">
        <PasswordInput />
      </Field>
      <Field label="Search clients" hideLabel>
        <SearchInput placeholder="Search clients" resultText="4 results" />
      </Field>
      <Field label="Note to the client" optional>
        <Textarea autoGrow placeholder="Shown on the invoice" />
      </Field>
    </div>
  );
}
