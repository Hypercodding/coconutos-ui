'use client';
import { useState } from 'react';
import { DatePicker, DateRangePicker, Field, type DateRange } from '@coconutos/ui';

export default function DatePickerDemo() {
  const [due, setDue] = useState<Date | null>(new Date(2026, 11, 15));
  const [range, setRange] = useState<DateRange>({ from: new Date(2026, 10, 1), to: new Date(2026, 10, 30) });
  return (
    <div className="demo-form">
      <Field label="Due date" hint='Type "15/12" or "15 dec", or pick a date.'>
        <DatePicker value={due} onValueChange={setDue} />
      </Field>
      <Field label="Period">
        <DateRangePicker value={range} onValueChange={setRange} />
      </Field>
    </div>
  );
}
