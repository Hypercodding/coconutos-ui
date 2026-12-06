import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Download, FileText, MoreHorizontal, Plus, Send, Trash2 } from 'lucide-react';
import {
  AIDraftCard, Alert, Avatar, AvatarStack, Badge, Banner, Button, Card, CardHeader, Checkbox, Chip, Combobox, ConfirmDialog, DataTable, DatePicker,
  Dialog, EmptyState, Field, FileDropzone, FileList, FileRow, IconButton, Input, KeyValueList, KpiTile, Menu, MenuItem, MenuSeparator, MoneyInput,
  OtpInput, Pagination, PasswordInput, PhoneInput, Progress, RadioGroup, SearchInput, SegmentedControl, Select, Sheet, Skeleton, Switch, Tabs,
  TabsContent, TabsList, TabsTrigger, Textarea, Tooltip, useToast, formatMoney,
} from '../src';

const meta: Meta = { title: 'Components' };
export default meta;
type S = StoryObj;

const Row = ({ children }: { children: React.ReactNode }) => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>{children}</div>;
const Col = ({ children, w = 420 }: { children: React.ReactNode; w?: number }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: w }}>{children}</div>;

export const Buttons: S = {
  render: () => (
    <Col w={900}>
      <Row>
        <Button variant="primary" leadingIcon={<Send />}>Send invoice</Button>
        <Button>Save draft</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="quiet">Skip</Button>
        <Button variant="brand-outline">Record payment</Button>
        <Button variant="soft">Post</Button>
        <Button variant="dashed" leadingIcon={<Plus />}>Add line</Button>
      </Row>
      <Row>
        <Button variant="danger" leadingIcon={<Trash2 />}>Delete invoice</Button>
        <Button variant="danger-outline">Decline</Button>
        <Button variant="danger-ghost">Remove</Button>
        <Button variant="ai">Draft with AI</Button>
        <Button variant="ai-solid">Ask</Button>
      </Row>
      <Row>
        <Button size="xs">xs 30</Button>
        <Button size="sm">sm 32</Button>
        <Button size="md">md 40</Button>
        <Button size="lg" variant="primary">lg 48</Button>
        <Button size="xl" variant="primary">xl 52</Button>
      </Row>
      <Row>
        <Button variant="primary" loading>Sending</Button>
        <Button variant="primary" disabled>Disabled</Button>
        <Button softDisabled>Needs approval</Button>
        <IconButton aria-label="Download PDF" icon={<Download />} />
        <IconButton aria-label="More actions" icon={<MoreHorizontal />} shape="ghost" />
      </Row>
    </Col>
  ),
};

export const Forms: S = {
  render: function Forms() {
    const [money, setMoney] = React.useState<number | null>(240000);
    const [otp, setOtp] = React.useState('');
    const [phone, setPhone] = React.useState('');
    const [date, setDate] = React.useState<Date | null>(new Date(2026, 11, 15));
    return (
      <Col>
        <Field label="Client name" hint="As it should appear on invoices.">
          <Input placeholder="Crescent Clinics" />
        </Field>
        <Field label="Email" error="Enter a valid email address.">
          <Input defaultValue="sana@" />
        </Field>
        <Field label="Discount" warning="Above the 15% you can give without approval.">
          <Input defaultValue="20" suffix="%" />
        </Field>
        <Field label="Password"><PasswordInput /></Field>
        <Field label="Search" hideLabel><SearchInput placeholder="Search clients" /></Field>
        <Field label="Amount"><MoneyInput currency="PKR" value={money} onValueChange={setMoney} /></Field>
        <Field label="WhatsApp number"><PhoneInput value={phone} onChange={(e) => setPhone(e.target.value)} onWhatsApp /></Field>
        <Field label="Due date"><DatePicker value={date} onValueChange={setDate} /></Field>
        <Field label="Payment terms">
          <Select defaultValue="15" options={[{ value: '0', label: 'Due on receipt' }, { value: '15', label: 'Net 15' }, { value: '30', label: 'Net 30' }]} />
        </Field>
        <Field label="Assign to">
          <Combobox multiple options={[{ value: 'sj', label: 'Sara Javed' }, { value: 'ha', label: 'Hamza Ali' }, { value: 'hr', label: 'Hina Raza' }]} defaultValue={['sj']} />
        </Field>
        <Field label="Note" optional counter="0 / 500"><Textarea autoGrow placeholder="Visible to the client" /></Field>
        <Field label="Code"><OtpInput value={otp} onChange={setOtp} /></Field>
        <Checkbox label="Send a copy to me" description="Goes to your email." />
        <RadioGroup label="Send by" defaultValue="wa" options={[{ value: 'wa', label: 'WhatsApp' }, { value: 'email', label: 'Email' }]} />
        <Switch label="Automatic reminders" description="−3, 0, +3, +7 and +14 days" defaultChecked />
      </Col>
    );
  },
};

export const StatusAndFeedback: S = {
  name: 'Status and feedback',
  render: function Status() {
    const toast = useToast();
    return (
      <Col w={640}>
        <Row>
          <Badge tone="success" dot>Paid</Badge>
          <Badge tone="warning">Part paid</Badge>
          <Badge tone="danger">Overdue 7 days</Badge>
          <Badge tone="info">Being checked</Badge>
          <Badge>Draft</Badge>
          <Badge tone="ai">AI</Badge>
          <Chip label="Status" value="Overdue" onRemove={() => {}} />
        </Row>
        <Row>
          <Avatar name="Ayesha Khan" size={40} online />
          <Avatar name="Crescent Clinics" kind="company" size={40} />
          <AvatarStack names={['Sara Javed', 'Hamza Ali', 'Hina Raza', 'Ali Raza']} />
        </Row>
        <Progress label="Budget used" value={82} valueText="PKR 820,000 of PKR 1,000,000" />
        <Alert tone="warning" title="Over the approval limit">A manager needs to approve discounts above 15%.</Alert>
        <Alert tone="danger" title="Payment failed">The bank declined the card. Nothing was charged.</Alert>
        <Banner tone="info" label="Trial">9 days left on your Pro trial.</Banner>
        <Skeleton shape="card" />
        <Row>
          <Button onClick={() => toast.success('Invoice sent to Crescent Clinics')}>Success toast</Button>
          <Button onClick={() => toast.undo('Invoice deleted', () => {})}>Undo toast</Button>
          <Button onClick={() => toast.error('Could not send', { onRetry: () => {} })}>Error toast</Button>
          <Tooltip content="Download as PDF" shortcut="D"><IconButton aria-label="Download" icon={<Download />} /></Tooltip>
        </Row>
      </Col>
    );
  },
};

export const Overlays: S = {
  render: () => (
    <Row>
      <Dialog title="Send invoice" description="INV-0142 goes to Al Noor Dental on WhatsApp and email." trigger={<Button variant="primary">Dialog</Button>} footer={<Button variant="primary">Send</Button>} showClose>
        <Field label="Message"><Textarea defaultValue="Assalam o Alaikum, please find the invoice attached." /></Field>
      </Dialog>
      <ConfirmDialog title="Delete INV-0142?" tone="danger" confirmLabel="Delete invoice" onConfirm={() => {}} trigger={<Button variant="danger-outline">Confirm</Button>}>
        This can't be undone. The client keeps any copy already sent.
      </ConfirmDialog>
      <Sheet title="Invoice INV-0142" trigger={<Button>Drawer</Button>}>
        <KeyValueList items={[{ label: 'Client', value: 'Al Noor Dental' }, { label: 'Total', value: formatMoney(240000, 'PKR') }]} />
      </Sheet>
      <Menu trigger={<Button trailingIcon={<MoreHorizontal />}>Menu</Button>}>
        <MenuItem icon={<FileText />}>Duplicate</MenuItem>
        <MenuItem icon={<Download />} shortcut="D">Download PDF</MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger" icon={<Trash2 />}>Delete</MenuItem>
      </Menu>
    </Row>
  ),
};

type Inv = { id: string; client: string; due: string; amount: number; status: 'Paid' | 'Overdue 7 days' | 'Due' };
const invoices: Inv[] = [
  { id: 'INV-0142', client: 'Al Noor Dental', due: '24 Nov', amount: 240000, status: 'Overdue 7 days' },
  { id: 'INV-0149', client: 'Crescent Clinics', due: '5 Dec', amount: 45000, status: 'Due' },
  { id: 'INV-0152', client: 'Crescent Clinics', due: '16 Dec', amount: 180000, status: 'Due' },
  { id: 'INV-0139', client: 'Margalla Properties', due: '10 Nov', amount: 612000, status: 'Paid' },
];

export const DataDisplay: S = {
  name: 'Data display',
  render: function Data() {
    const [sel, setSel] = React.useState<Set<string>>(new Set());
    const [page, setPage] = React.useState(1);
    return (
      <Col w={1100}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px,1fr))', gap: 16 }}>
          <KpiTile label="Owed to you" value="PKR 4.8M" delta="12%" up good={false} note="14 invoices" spark={[3, 4, 3.6, 4.2, 4.8]} />
          <KpiTile label="Paid this month" value="PKR 2.31M" delta="8%" up good tone="good" />
          <KpiTile label="Overdue" value="PKR 612K" pill="3 invoices" tone="danger" />
          <KpiTile label="Collection rate" value="86%" progress={86} />
        </div>
        <DataTable<Inv>
          label="Invoices"
          rows={invoices}
          getRowId={(r) => r.id}
          rowLabel={(r) => r.id}
          selectable
          selected={sel}
          onSelectedChange={setSel}
          columns={[
            { key: 'id', header: 'Invoice', kind: 'id' },
            { key: 'client', header: 'Client' },
            { key: 'due', header: 'Due', kind: 'date' },
            { key: 'status', header: 'Status', cell: (r) => <Badge tone={r.status === 'Paid' ? 'success' : r.status === 'Due' ? 'neutral' : 'danger'}>{r.status}</Badge> },
            { key: 'amount', header: 'Amount', kind: 'number', align: 'end', cell: (r) => formatMoney(r.amount, 'PKR') },
          ]}
          footer={<Pagination page={page} pageSize={4} total={14} noun="invoices" onPageChange={setPage} />}
        />
        <Card>
          <CardHeader title="Files" count={2} />
          <FileList>
            <FileRow name="Home page design v2.fig" size={4200000} kind="FIG" state="done" />
            <FileRow name="Meeting notes 26 Nov.pdf" size={340000} kind="PDF" state="uploading" progress={62} />
          </FileList>
          <FileDropzone onFiles={() => {}} height={140} />
        </Card>
        <Tabs defaultValue="all">
          <TabsList aria-label="Filter">
            <TabsTrigger value="all" count={14}>All</TabsTrigger>
            <TabsTrigger value="overdue" count={3} countTone="danger">Overdue</TabsTrigger>
          </TabsList>
          <TabsContent value="all"><SegmentedControl aria-label="Range" defaultValue="m" options={[{ value: 'w', label: 'Week' }, { value: 'm', label: 'Month' }, { value: 'q', label: 'Quarter' }]} /></TabsContent>
          <TabsContent value="overdue">3 overdue</TabsContent>
        </Tabs>
        <EmptyState title="No invoices yet" actions={<Button variant="primary">New invoice</Button>}>Invoices you create or import show here.</EmptyState>
        <AIDraftCard state="ready" draft="Hi Dr. Sana, a gentle reminder that INV-0149 (PKR 45,000) is due on 5 Dec." primaryLabel="Send on WhatsApp" refinements={['Shorter', 'More formal', 'In Urdu']} />
      </Col>
    );
  },
};
