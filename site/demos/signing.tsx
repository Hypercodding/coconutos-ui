'use client';
import { useState } from 'react';
import { ConsentCheckbox, PortalCard, SignaturePad, SignerOrder, StatusTimeline, TapToSign } from '@coconutos/ui/portal';

export default function SigningDemo() {
  const [signed, setSigned] = useState(false);
  return (
    <div className="demo-stack" style={{ maxWidth: 420 }}>
      <PortalCard>
        <h3 className="demo-h">Who signs, in order</h3>
        <SignerOrder signers={[{ name: 'Dr. Sana Mir, Crescent Clinics', you: true, state: 'current' }, { name: 'Ayesha Khan, Coconut Studio', state: 'pending' }]} />
      </PortalCard>
      <TapToSign signature={signed ? 'Sana Mir' : undefined} onClick={() => setSigned(true)} />
      <SignaturePad defaultName="Sana Mir" />
      <ConsentCheckbox>I have read the contract and agree to sign it electronically.</ConsentCheckbox>
      <PortalCard>
        <h3 className="demo-h">What happens next</h3>
        <StatusTimeline steps={[{ state: 'done', label: 'Sent by Coconut Studio · 27 Nov' }, { state: 'done', label: 'Signed by you · 30 Nov, 16:12' }, { state: 'waiting', label: 'Countersignature by Ayesha Khan' }]} />
      </PortalCard>
    </div>
  );
}
