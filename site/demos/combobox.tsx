'use client';
import { useState } from 'react';
import { Combobox, Field } from '@coconutos/ui';

const people = [
  { value: 'sj', label: 'Sara Javed', description: 'Project manager' },
  { value: 'ha', label: 'Hamza Ali', description: 'Designer' },
  { value: 'hr', label: 'Hina Raza', description: 'Support' },
  { value: 'ak', label: 'Ayesha Khan', description: 'Owner' },
];

export default function ComboboxDemo() {
  const [team, setTeam] = useState<string | string[] | null>(['sj']);
  const [client, setClient] = useState<string | string[] | null>(null);
  return (
    <div className="demo-form">
      <Field label="Assign to">
        <Combobox multiple options={people} value={team} onValueChange={setTeam} />
      </Field>
      <Field label="Client">
        <Combobox
          placeholder="Choose a client"
          searchable
          options={[{ value: 'cc', label: 'Crescent Clinics' }, { value: 'and', label: 'Al Noor Dental' }, { value: 'mp', label: 'Margalla Properties' }]}
          value={client}
          onValueChange={setClient}
          onCreate={(name) => alert(`Create client “${name}”`)}
        />
      </Field>
    </div>
  );
}
