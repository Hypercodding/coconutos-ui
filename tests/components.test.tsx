import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { renderUI } from './utils';
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  ConfirmDialog,
  DataTable,
  EmptyState,
  Field,
  IconButton,
  Input,
  KpiTile,
  MoneyInput,
  OtpInput,
  SearchInput,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useToast,
  AppShell,
  Sidebar,
  TopBar,
  PageHeader,
  SidebarAccount,
  navForRole,
} from '../src';

describe('Button', () => {
  it('renders variants and fires clicks', async () => {
    const onClick = vi.fn();
    renderUI(<Button variant="primary" onClick={onClick}>Send invoice</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Send invoice' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole('button')).toHaveClass('cos-btn--primary');
  });
  it('blocks clicks and announces busy while loading', async () => {
    const onClick = vi.fn();
    renderUI(<Button loading onClick={onClick}>Save</Button>);
    const btn = screen.getByRole('button', { name: /save/i });
    expect(btn).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });
  it('keeps soft-disabled buttons focusable', () => {
    renderUI(<Button softDisabled>Send</Button>);
    const btn = screen.getByRole('button', { name: 'Send' });
    expect(btn).toHaveAttribute('aria-disabled', 'true');
    expect(btn).not.toBeDisabled();
  });
  it('requires a label on icon buttons', () => {
    renderUI(<IconButton aria-label="More actions" icon={<svg />} />);
    expect(screen.getByRole('button', { name: 'More actions' })).toBeInTheDocument();
  });
});

describe('Field + Input', () => {
  it('links label, hint and error to the input', async () => {
    const { container } = renderUI(
      <Field label="Client email" hint="We send invoices here." error="Enter a valid email address.">
        <Input defaultValue="ayesha@" />
      </Field>,
    );
    const input = screen.getByLabelText('Client email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Enter a valid email address.'); // the error replaces the hint
    expect(await axe(container)).toHaveNoViolations();
  });
  it('SearchInput clears with Escape', async () => {
    renderUI(<SearchInput aria-label="Search clients" defaultValue="crescent" />);
    const input = screen.getByRole('searchbox', { name: 'Search clients' });
    await userEvent.type(input, '{Escape}');
    expect(input).toHaveValue('');
  });
});

describe('MoneyInput', () => {
  it('groups digits as you type and reports a number', async () => {
    const onValueChange = vi.fn();
    renderUI(
      <Field label="Amount">
        <MoneyInput currency="PKR" onValueChange={onValueChange} />
      </Field>,
    );
    const input = screen.getByLabelText('Amount');
    await userEvent.type(input, '240000');
    expect(input).toHaveValue('240,000');
    expect(onValueChange).toHaveBeenLastCalledWith(240000);
  });
});

describe('OtpInput', () => {
  it('fills every cell from a paste and completes', async () => {
    const onComplete = vi.fn();
    function Demo() {
      const [v, setV] = React.useState('');
      return <OtpInput value={v} onChange={setV} onComplete={onComplete} />;
    }
    renderUI(<Demo />);
    const first = screen.getAllByRole('textbox')[0]!;
    first.focus();
    await userEvent.paste('481052');
    expect(onComplete).toHaveBeenCalledWith('481052');
  });
});

describe('Choice controls', () => {
  it('Checkbox and Switch toggle', async () => {
    renderUI(
      <>
        <Checkbox label="Send a copy to me" />
        <Switch label="WhatsApp reminders" />
      </>,
    );
    const cb = screen.getByRole('checkbox', { name: 'Send a copy to me' });
    await userEvent.click(cb);
    expect(cb).toBeChecked();
    const sw = screen.getByRole('switch', { name: 'WhatsApp reminders' });
    await userEvent.click(sw);
    expect(sw).toBeChecked();
  });
});

describe('Tabs', () => {
  it('switches panels with the keyboard', async () => {
    renderUI(
      <Tabs defaultValue="open">
        <TabsList aria-label="Invoices">
          <TabsTrigger value="open" count={4}>Open</TabsTrigger>
          <TabsTrigger value="paid">Paid</TabsTrigger>
        </TabsList>
        <TabsContent value="open">Open list</TabsContent>
        <TabsContent value="paid">Paid list</TabsContent>
      </Tabs>,
    );
    screen.getByRole('tab', { name: /open/i }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Paid' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Paid list')).toBeVisible();
  });
});

describe('ConfirmDialog', () => {
  it('focuses Cancel first for danger and confirms', async () => {
    const onConfirm = vi.fn();
    renderUI(<ConfirmDialog open title="Delete INV-0142?" tone="danger" confirmLabel="Delete invoice" onConfirm={onConfirm} onOpenChange={() => {}} />);
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveAccessibleName('Delete INV-0142?');
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Delete invoice' }));
    expect(onConfirm).toHaveBeenCalled();
  });
});

describe('Toast', () => {
  it('shows a success toast and an undo toast with a working action', async () => {
    const onUndo = vi.fn();
    function Demo() {
      const toast = useToast();
      return (
        <>
          <Button onClick={() => toast.success('Invoice sent')}>ok</Button>
          <Button onClick={() => toast.undo('Invoice deleted', onUndo)}>del</Button>
        </>
      );
    }
    renderUI(<Demo />);
    await userEvent.click(screen.getByRole('button', { name: 'ok' }));
    expect(await screen.findByText('Invoice sent')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'del' }));
    await userEvent.click(await screen.findByRole('button', { name: /undo/i }));
    expect(onUndo).toHaveBeenCalled();
  });
});

type Row = { id: string; client: string; amount: number };
const rows: Row[] = [
  { id: 'INV-0142', client: 'Al Noor Dental', amount: 240000 },
  { id: 'INV-0149', client: 'Crescent Clinics', amount: 45000 },
];

describe('DataTable', () => {
  it('renders, selects all and sorts', async () => {
    const onSelectedChange = vi.fn();
    const onSortChange = vi.fn();
    const { container } = renderUI(
      <DataTable<Row>
        label="Invoices"
        rows={rows}
        getRowId={(r) => r.id}
        rowLabel={(r) => r.id}
        selectable
        selected={new Set()}
        onSelectedChange={onSelectedChange}
        sort={{ key: 'amount', direction: 'desc' }}
        onSortChange={onSortChange}
        columns={[
          { key: 'id', header: 'Invoice', kind: 'id' },
          { key: 'client', header: 'Client' },
          { key: 'amount', header: 'Amount', kind: 'number', align: 'end', sortable: true, cell: (r) => `PKR ${r.amount.toLocaleString('en-US')}` },
        ]}
      />,
    );
    expect(screen.getByRole('table', { name: 'Invoices' })).toBeInTheDocument();
    expect(screen.getByText('PKR 240,000')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('checkbox', { name: /select all/i }));
    expect(onSelectedChange).toHaveBeenCalledWith(new Set(['INV-0142', 'INV-0149']));
    expect(screen.getByRole('columnheader', { name: /amount/i })).toHaveAttribute('aria-sort', 'descending');
    await userEvent.click(screen.getByRole('button', { name: /amount/i }));
    expect(onSortChange).toHaveBeenCalledWith({ key: 'amount', direction: 'asc' });
    expect(await axe(container)).toHaveNoViolations();
  });
  it('shows the empty slot', () => {
    renderUI(<DataTable<Row> label="Invoices" rows={[]} getRowId={(r) => r.id} columns={[{ key: 'id', header: 'Invoice' }]} empty={<EmptyState title="No invoices yet" />} />);
    expect(screen.getByText('No invoices yet')).toBeInTheDocument();
  });
});

describe('Display', () => {
  it('Badge, Alert and KpiTile render accessibly', async () => {
    const { container } = renderUI(
      <div>
        <Badge tone="danger">Overdue 7 days</Badge>
        <Alert tone="warning" title="Over the limit">PKR 180,000 is above the approval limit.</Alert>
        <KpiTile label="Owed to you" value="PKR 4.8M" />
      </div>,
    );
    expect(screen.getByText('Overdue 7 days')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('App shell', () => {
  it('builds the side menu by role with scope notes and counts', () => {
    const groups = navForRole('finance', (k) => `/${k}`, { approvals: 9 });
    const labels = groups.flatMap((g) => g.items.map((i) => i.key));
    expect(labels).toContain('invoices');
    expect(labels).not.toContain('leads');
    expect(groups.find((g) => g.label === 'Sell')?.items.find((i) => i.key === 'deals')?.scope).toBe('view');
    expect(navForRole('owner', (k) => `/${k}`).flatMap((g) => g.items)).toHaveLength(18);
  });
  it('renders with current page and skip link', async () => {
    const { container } = renderUI(
      <AppShell sidebar={<Sidebar groups={navForRole('owner', (k) => `/${k}`, { approvals: 9 })} active="invoices" />} topbar={<TopBar onSearch={() => {}} onAskAI={() => {}} />}>
        <PageHeader title="Invoices" actions={<Button variant="primary">New invoice</Button>} />
      </AppShell>,
    );
    expect(screen.getByRole('link', { name: 'Invoices' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Skip to content' })).toBeInTheDocument();
    expect(screen.getByText('9')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('opens the side menu from the top bar', async () => {
    const { container } = renderUI(<AppShell sidebar={<Sidebar groups={[]} />} topbar={<TopBar />}>x</AppShell>);
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(container.querySelector('.cos-shell--nav-open')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Close menu' }));
    await waitFor(() => expect(container.querySelector('.cos-shell--nav-open')).toBeNull());
  });
  it('folds to the icon rail from the button and from Cmd+\\', async () => {
    const onCollapsedChange = vi.fn();
    const groups = [{ label: 'Work', items: [{ key: 'deals', label: 'Deals', href: '/deals', count: 3 }] }];
    const { container } = renderUI(
      <AppShell onCollapsedChange={onCollapsedChange} sidebar={<Sidebar groups={groups} footer={<SidebarAccount initials="MH" name="Muhammad" detail="Owner" />} />} topbar={<TopBar />}>
        x
      </AppShell>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Collapse menu' }));
    expect(container.querySelector('.cos-sidebar--collapsed')).not.toBeNull();
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true);
    // The label stays in the link for screen readers on the rail.
    expect(screen.getByRole('link', { name: /Deals/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Your account: Muhammad, Owner' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: '\\', metaKey: true });
    expect(container.querySelector('.cos-sidebar--collapsed')).toBeNull();
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
    fireEvent.keyDown(window, { key: '\\', ctrlKey: true, shiftKey: true });
    expect(container.querySelector('.cos-sidebar--collapsed')).toBeNull();
  });
  it('starts folded when asked and never folds a fixed menu', () => {
    const { container } = renderUI(
      <AppShell defaultCollapsed sidebar={<Sidebar collapsible={false} label="Settings" groups={[]} />} topbar={<TopBar />}>
        x
      </AppShell>,
    );
    expect(container.querySelector('.cos-shell--collapsed')).not.toBeNull();
    expect(container.querySelector('.cos-sidebar--collapsed')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Collapse menu' })).toBeNull();
    expect(screen.getByRole('navigation', { name: 'Settings' })).toBeInTheDocument();
  });
  it('keeps unbuilt modules in a closed Coming soon group', async () => {
    const { container } = renderUI(
      <AppShell sidebar={<Sidebar groups={[]} soon={[{ key: 'invoices', label: 'Invoices' }, { key: 'payroll', label: 'Payroll' }]} />} topbar={<TopBar />}>
        x
      </AppShell>,
    );
    const toggle = screen.getByRole('button', { name: /Coming soon/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Payroll')).toBeNull();
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Payroll')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

void act;
