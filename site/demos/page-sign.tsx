'use client';
import { useState } from 'react';
import { Button } from '@coconutos/ui';
import { ConsentCheckbox, PortalCard, PortalHeader, PortalPageHeader, PublicPage, SignaturePad, SignerOrder, StickyActionBar, TapToSign } from '@coconutos/ui/portal';

export default function SignPage() {
  const [signed, setSigned] = useState(false);
  return (
    <PublicPage
      header={<PortalHeader brand={{ name: 'Coconut Studio' }} end={<Button lang="ur">اردو</Button>} />}
      actionBar={<StickyActionBar layout="row" status={<><strong>1 field left</strong><br />Your signature</>}><Button variant="primary" size="lg">Next field</Button></StickyActionBar>}
    >
      <PortalPageHeader eyebrow="Contract CT-0031 · version 2 · for Crescent Clinics" title="Social media retainer agreement" />
      <PortalCard>
        <h3 className="demo-h">Who signs, in order</h3>
        <SignerOrder signers={[{ name: 'Dr. Sana Mir, Crescent Clinics', you: true, state: 'current' }, { name: 'Ayesha Khan, Coconut Studio', state: 'pending' }]} />
      </PortalCard>
      <TapToSign signature={signed ? 'Sana Mir' : undefined} onClick={() => setSigned(true)} />
      <SignaturePad defaultName="Sana Mir" />
      <ConsentCheckbox>I have read the contract and agree to sign it electronically. My e-signature counts the same as signing on paper.</ConsentCheckbox>
    </PublicPage>
  );
}
