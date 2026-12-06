'use client';
import { Progress, StackedBar } from '@coconutos/ui';

export default function ProgressDemo() {
  return (
    <div className="demo-stack" style={{ maxWidth: 520 }}>
      <Progress label="Design milestone" value={42} valueText="42%" />
      <Progress label="Budget used" value={82} valueText="PKR 820,000 of PKR 1,000,000" description="Turns amber from 75%." />
      <Progress label="Hours used" value={112} valueText="56 of 50 h" description="Over 100% is red." />
      <StackedBar
        segments={[
          { label: 'Not due', value: 1_900_000, color: 'accent' },
          { label: '1–30 days', value: 1_100_000, color: 'warning' },
          { label: '31–60 days', value: 600_000, color: 'danger' },
          { label: '60+ days', value: 220_000, color: 'bg-muted' },
        ]}
      />
    </div>
  );
}
