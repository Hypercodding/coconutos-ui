'use client';
import { Callout, PortalStatusPage, StatusStrip } from '@coconutos/ui/portal';

export default function CalloutDemo() {
  return (
    <div className="demo-stack" style={{ maxWidth: 420 }}>
      <Callout tone="success" icon title="Payment details received">We'll confirm within one working day.</Callout>
      <Callout tone="danger" icon title="Payment didn't go through">Your bank declined the card. Nothing was charged.</Callout>
      <Callout tone="neutral">Ask Dr. Sana Mir (Client Admin) to approve this design.</Callout>
      <StatusStrip tone="warning" lead="On hold while we sort out your question." action={<a href="#">View</a>} />
      <PortalStatusPage
        tone="warning"
        title="This link has expired"
        detail={<span>We'll send a fresh link to <strong className="cos-num">WhatsApp +92 300 ••• •418</strong></span>}
        primary={<button type="button" className="cos-btn cos-btn--primary cos-btn--lg cos-btn--full">Send me a new link</button>}
      >
        Links work for 7 days. This one was sent on 24 Nov 2026.
      </PortalStatusPage>
    </div>
  );
}
