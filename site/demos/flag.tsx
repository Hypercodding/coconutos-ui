'use client';
import { Flag } from '@coconutos/ui';

export default function FlagDemo() {
  return (
    <div className="demo-row">
      {['PK', 'AE', 'SA', 'GB', 'US', 'PKR', 'AED', 'USD'].map((code) => (
        <span key={code} className="demo-row" style={{ gap: 6 }}><Flag code={code} size={20} /> <code>{code}</code></span>
      ))}
    </div>
  );
}
