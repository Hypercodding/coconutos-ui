import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CircleHelp, Plus } from 'lucide-react';
import { AccountButton, AppShell, Badge, Banner, Button, DataTable, Menu, MenuItem, NotificationButton, PageHeader, Sidebar, TopBar, WorkspaceSwitcher, formatMoney, navForRole, type Role } from '../src';

const meta: Meta<{ role: Role }> = {
  title: 'Team app/App shell',
  parameters: { layout: 'fullscreen' },
  args: { role: 'owner' },
  argTypes: { role: { control: 'select', options: ['owner', 'admin', 'manager', 'sales', 'member', 'finance', 'support', 'viewer'] } },
};
export default meta;

export const InvoicesPage: StoryObj<{ role: Role }> = {
  render: ({ role }) => (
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
      <PageHeader title="Invoices" description="All clients · reminders run on −3, 0, +3, +7 and +14 days" actions={<><Button>Import</Button><Button variant="primary" leadingIcon={<Plus />}>New invoice</Button></>} />
      <DataTable
        label="Invoices"
        rows={[
          { id: 'INV-0142', client: 'Al Noor Dental', amount: 240000 },
          { id: 'INV-0149', client: 'Crescent Clinics', amount: 45000 },
        ]}
        getRowId={(r) => r.id}
        columns={[
          { key: 'id', header: 'Invoice', kind: 'id' },
          { key: 'client', header: 'Client' },
          { key: 'status', header: 'Status', cell: () => <Badge tone="danger">Overdue 7 days</Badge> },
          { key: 'amount', header: 'Amount', kind: 'number', align: 'end', cell: (r) => formatMoney(r.amount, 'PKR') },
        ]}
      />
    </AppShell>
  ),
};
