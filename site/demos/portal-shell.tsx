'use client';
import { formatMoney } from '@coconutos/ui';
import {
  ActionCard, AskCard, InvoiceRow, InvoiceTotals, PortalCard, PortalPageHeader, PortalSection, PortalShell,
  ProjectSummaryCard, portalNav,
} from '@coconutos/ui/portal';

const pm = { name: 'Sara Javed', role: 'Project manager', whatsappHref: 'https://wa.me/923001234567' };

export default function PortalHomeDemo() {
  return (
    <PortalShell
      brand={{ name: 'Coconut Studio' }}
      clientName="Crescent Clinics"
      user={{ name: 'Dr. Sana Mir', initials: 'SM', role: 'Client Admin', isAdmin: true }}
      nav={portalNav((k) => `#${k}`)}
      active="home"
      onSearch={() => {}}
      askHref="#ask"
    >
      <PortalPageHeader title="Hello, Dr. Sana" aside="Tuesday 1 Dec 2026" />
      <PortalSection title="Needs your action" count={3}>
        <div className="cos-p-action-grid">
          <ActionCard title="Approve Home page design v2" meta="Website · sent 29 Nov" due="Due 3 Dec" ctaLabel="Review" ctaVariant="primary" href="#review" />
          <ActionCard title="Change request: Urdu pages" meta="+PKR 180,000 · +6 working days" due="Decide by 4 Dec" ctaLabel="Decide" href="#cr" />
          <ActionCard title="Pay PKR 45,000 left on INV-0149" meta="Photography day · part paid" due="Due 5 Dec" ctaLabel="Pay" href="#pay" />
        </div>
      </PortalSection>
      <PortalSection title="Your projects">
        <ProjectSummaryCard name="Clinic website" href="#p" progress={42} summary="Now: Design, waiting for your approval · Next: Build, due 19 Dec" pm={pm} />
      </PortalSection>
      <PortalSection title="Invoices">
        <PortalCard compact style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <InvoiceTotals items={[{ label: 'To pay', value: formatMoney(225000, 'PKR') }, { label: 'Being checked', value: formatMoney(38000, 'PKR') }]} />
          <InvoiceRow number="INV-0149" title="Photography day" statusText="Part paid · PKR 45,000 left · due 5 Dec" tone="warning" amount="PKR 45,000" href="#" />
          <InvoiceRow number="INV-0152" title="Retainer, December" statusText="Due 16 Dec" amount="PKR 180,000" href="#" />
        </PortalCard>
      </PortalSection>
      <AskCard onAsk={() => {}} helper="Answers come only from your own projects, files and invoices." />
    </PortalShell>
  );
}
