'use client';
import { Alert, Banner, BannerAction, Button } from '@coconutos/ui';

export default function AlertDemo() {
  return (
    <div className="demo-stack" style={{ maxWidth: 640 }}>
      <Alert tone="info" title="Reminders are on">Crescent Clinics gets a WhatsApp reminder 3 days before the due date.</Alert>
      <Alert tone="success" title="Payment recorded">PKR 45,000 from Crescent Clinics on 30 Nov 2026.</Alert>
      <Alert tone="warning" title="Over the approval limit" action={<Button size="sm">Ask for approval</Button>}>
        A manager needs to approve discounts above 15%.
      </Alert>
      <Alert tone="danger" title="Payment failed">The bank declined the card. Nothing was charged.</Alert>
      <Banner tone="warning" label="Reminders paused" actions={<BannerAction primary>Reconnect</BannerAction>}>
        WhatsApp is disconnected. Reconnect it in Settings.
      </Banner>
      <Banner tone="staff" label="Staff access" onDismiss={() => {}}>You are viewing Coconut Studio as Coconut OS support.</Banner>
    </div>
  );
}
