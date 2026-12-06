'use client';
import { useState } from 'react';
import { CircleHelp, Plus } from 'lucide-react';
import {
  AccountButton, AppShell, Badge, Banner, Button, DataTable, KpiTile, Menu, MenuItem, NotificationButton,
  PageHeader, Sidebar, TopBar, WorkspaceSwitcher, formatMoney, navForRole, type Role,
} from '@coconutos/ui';

type Invoice = { id: string; client: string; due: string; amount: number; status: string; tone: 'danger' | 'neutral' | 'success' };
const rows: Invoice[] = [
  { id: 'INV-0142', client: 'Al Noor Dental', due: '24 Nov', amount: 240000, status: 'Overdue 7 days', tone: 'danger' },
  { id: 'INV-0149', client: 'Crescent Clinics', due: '5 Dec', amount: 45000, status: 'Part paid', tone: 'neutral' },
  { id: 'INV-0152', client: 'Crescent Clinics', due: '16 Dec', amount: 180000, status: 'Due', tone: 'neutral' },
  { id: 'INV-0139', client: 'Margalla Properties', due: '10 Nov', amount: 612000, status: 'Paid', tone: 'success' },
];

export default function AppShellDemo() {
  const [role] = useState<Role>('owner');
  return (
    <AppShell
      sidebar={
        <Sidebar
          active="invoices"
          groups={navForRole(role, (k) => `#${k}`, { approvals: 9, tickets: 3 })}
          header={
            <Menu trigger={<WorkspaceSwitcher name="Coconut Studio" subline="Pro trial · 9 days left" />}>
              <MenuItem>Coconut Studio</MenuItem>
              <MenuItem>Create a workspace</MenuItem>
            </Menu>
          }
        />
      }
      topbar={
        <TopBar
          onSearch={() => {}}
          onAskAI={() => {}}
          actions={
            <>
              <button type="button" className="cos-topbar__icon" aria-label="Help"><CircleHelp aria-hidden="true" /></button>
              <NotificationButton unread={4} />
            </>
          }
          account={<AccountButton initials="AK" who="Ayesha Khan, Owner" />}
        />
      }
      banner={<Banner tone="warning" label="Reminders paused">WhatsApp is disconnected. Reconnect it in Settings.</Banner>}
    >
      <PageHeader
        title="Invoices"
        description="All clients · reminders run on −3, 0, +3, +7 and +14 days"
        actions={<><Button>Import</Button><Button variant="primary" leadingIcon={<Plus />}>New invoice</Button></>}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBlockEnd: 20 }}>
        <KpiTile label="Owed to you" value="PKR 4.8M" delta="12%" up good={false} note="14 invoices" />
        <KpiTile label="Paid this month" value="PKR 2.31M" delta="8%" up good tone="good" />
        <KpiTile label="Overdue" value="PKR 612K" pill="3 invoices" tone="danger" />
      </div>
      <DataTable<Invoice>
        label="Invoices"
        rows={rows}
        getRowId={(r) => r.id}
        columns={[
          { key: 'id', header: 'Invoice', kind: 'id' },
          { key: 'client', header: 'Client' },
          { key: 'due', header: 'Due', kind: 'date' },
          { key: 'status', header: 'Status', cell: (r) => <Badge tone={r.tone}>{r.status}</Badge> },
          { key: 'amount', header: 'Amount', kind: 'number', align: 'end', cell: (r) => formatMoney(r.amount, 'PKR') },
        ]}
      />
    </AppShell>
  );
}
