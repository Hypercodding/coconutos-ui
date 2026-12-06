'use client';
import { useMemo, useState } from 'react';
import { Download, Send } from 'lucide-react';
import { Badge, BulkBar, Button, DataTable, IconButton, Pagination, formatMoney, type SortState } from '@coconutos/ui';

type Invoice = { id: string; client: string; due: string; amount: number; status: 'Paid' | 'Overdue 7 days' | 'Due' };

const rows: Invoice[] = [
  { id: 'INV-0142', client: 'Al Noor Dental', due: '24 Nov', amount: 240000, status: 'Overdue 7 days' },
  { id: 'INV-0149', client: 'Crescent Clinics', due: '5 Dec', amount: 45000, status: 'Due' },
  { id: 'INV-0152', client: 'Crescent Clinics', due: '16 Dec', amount: 180000, status: 'Due' },
  { id: 'INV-0139', client: 'Margalla Properties', due: '10 Nov', amount: 612000, status: 'Paid' },
];

export default function DataTableDemo() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<SortState | null>({ key: 'amount', direction: 'desc' });
  const [page, setPage] = useState(1);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const k = sort.key as keyof Invoice;
    return [...rows].sort((a, b) => (a[k] > b[k] ? 1 : -1) * (sort.direction === 'asc' ? 1 : -1));
  }, [sort]);

  return (
    <DataTable<Invoice>
      label="Invoices"
      rows={sorted}
      getRowId={(r) => r.id}
      rowLabel={(r) => r.id}
      selectable
      selected={selected}
      onSelectedChange={setSelected}
      sort={sort}
      onSortChange={setSort}
      columns={[
        { key: 'id', header: 'Invoice', kind: 'id', sortable: true },
        { key: 'client', header: 'Client', sortable: true },
        { key: 'due', header: 'Due', kind: 'date' },
        { key: 'status', header: 'Status', cell: (r) => <Badge tone={r.status === 'Paid' ? 'success' : r.status === 'Due' ? 'neutral' : 'danger'}>{r.status}</Badge> },
        { key: 'amount', header: 'Amount', kind: 'number', align: 'end', sortable: true, cell: (r) => formatMoney(r.amount, 'PKR') },
      ]}
      rowActions={(r) => <IconButton aria-label={`Download ${r.id}`} icon={<Download />} shape="ghost" />}
      bulkBar={
        selected.size > 0 ? (
          <BulkBar count={selected.size} onClear={() => setSelected(new Set())} actions={<Button size="sm" leadingIcon={<Send />}>Send reminders</Button>} />
        ) : null
      }
      footer={<Pagination page={page} pageSize={4} total={14} noun="invoices" onPageChange={setPage} />}
    />
  );
}
