'use client';
import { Filter } from 'lucide-react';
import { Button, Checkbox, Popover, PopoverClose } from '@coconutos/ui';

export default function PopoverDemo() {
  return (
    <Popover label="Filter invoices" width={260} trigger={<Button leadingIcon={<Filter />}>Filter</Button>}>
      <div className="demo-stack" style={{ gap: 10 }}>
        <strong>Status</strong>
        <Checkbox label="Overdue" defaultChecked />
        <Checkbox label="Due" defaultChecked />
        <Checkbox label="Paid" />
        <PopoverClose asChild><Button variant="primary" size="sm">Apply</Button></PopoverClose>
      </div>
    </Popover>
  );
}
