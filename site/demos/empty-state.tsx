'use client';
import { FileText } from 'lucide-react';
import { Button, EmptyState } from '@coconutos/ui';

export default function EmptyStateDemo() {
  return (
    <EmptyState
      icon={<FileText />}
      title="No invoices yet"
      actions={<><Button>Import from Excel</Button><Button variant="primary">New invoice</Button></>}
      footnote="Tip: send your first invoice on WhatsApp and get paid faster."
    >
      Invoices you create or import show here, with who has paid and who hasn't.
    </EmptyState>
  );
}
