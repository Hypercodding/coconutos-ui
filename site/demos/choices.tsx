'use client';
import { Checkbox, RadioGroup, SegmentedControl, Switch } from '@coconutos/ui';

export default function ChoicesDemo() {
  return (
    <div className="demo-form">
      <Checkbox label="Send a copy to me" description="Goes to your email." defaultChecked />
      <Checkbox label="Attach the PDF" />
      <RadioGroup
        label="Send by"
        defaultValue="wa"
        options={[
          { value: 'wa', label: 'WhatsApp', description: 'From the studio number' },
          { value: 'email', label: 'Email' },
          { value: 'both', label: 'Both' },
        ]}
      />
      <Switch label="Automatic reminders" description="−3, 0, +3, +7 and +14 days" defaultChecked />
      <SegmentedControl aria-label="Range" defaultValue="m" options={[{ value: 'w', label: 'Week' }, { value: 'm', label: 'Month' }, { value: 'q', label: 'Quarter' }]} />
    </div>
  );
}
