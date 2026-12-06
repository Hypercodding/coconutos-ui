'use client';
import { Button, KeyValueList, Sheet, formatMoney } from '@coconutos/ui';

export default function SheetDemo() {
  return (
    <div className="demo-row">
      <Sheet title="Invoice INV-0142" description="Al Noor Dental" trigger={<Button>Side drawer</Button>} footer={<Button variant="primary">Record payment</Button>}>
        <KeyValueList
          items={[
            { label: 'Issued', value: '10 Nov 2026' },
            { label: 'Due', value: '24 Nov 2026' },
            { label: 'Total', value: formatMoney(240000, 'PKR'), total: true },
          ]}
        />
      </Sheet>
      <Sheet side="bottom" title="Upload proof of payment" trigger={<Button>Bottom sheet</Button>} footer={<Button variant="primary" size="lg" fullWidth>Send</Button>}>
        <p style={{ margin: 0 }}>A screenshot of the transfer is enough. We confirm within one working day.</p>
      </Sheet>
    </div>
  );
}
