'use client';
import { Button } from '@coconutos/ui';
import { PortalHeader, PortalStatusPage, PublicPage } from '@coconutos/ui/portal';

export default function ExpiredLinkPage() {
  return (
    <PublicPage header={<PortalHeader brand={{ name: 'Coconut Studio' }} />}>
      <PortalStatusPage
        tone="warning"
        title="This link has expired"
        detail={<span>We'll send a fresh link to <strong className="cos-num">WhatsApp +92 300 ••• •418</strong></span>}
        primary={<Button variant="primary" size="lg" fullWidth>Send me a new link</Button>}
        secondary={<Button variant="quiet" size="lg" fullWidth>Sign in another way</Button>}
      >
        Links work for 7 days. This one was sent on 24 Nov 2026.
      </PortalStatusPage>
    </PublicPage>
  );
}
