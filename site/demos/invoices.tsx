'use client';
import { BankDetails, CardPayButton, InvoiceSummaryCard, PortalHeader, PublicPage } from '@coconutos/ui/portal';

export default function PayInvoiceDemo() {
  return (
    <PublicPage
      header={<PortalHeader brand={{ name: 'Coconut Studio' }} end={<a href="#pdf">Download PDF</a>} />}
      footer={<span>Questions about this invoice? <a href="#m">Message Coconut Studio</a></span>}
    >
      <InvoiceSummaryCard
        eyebrow="Invoice INV-0142 for Al Noor Dental"
        amount="PKR 240,000"
        status="overdue"
        dueText="24 Nov 2026"
        description="Patient app, milestone 2: booking and reminders. Includes 16% sales tax."
      />
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h1 style={{ fontSize: 17, margin: 0 }}>How would you like to pay?</h1>
        <CardPayButton href="#card" subtitle="Visa, Mastercard, PayPak · secured by Safepay" />
        <BankDetails
          rows={[
            { label: 'Raast ID', value: '0300 1234567' },
            { label: 'IBAN · Meezan Bank · Coconut Studio', value: 'PK36 MEZN 0000 0012 3456 7890' },
            { label: 'Reference', value: 'INV-0142' },
          ]}
          onProof={() => {}}
          note="Coconut Studio confirms transfers within one working day."
        />
      </section>
    </PublicPage>
  );
}
