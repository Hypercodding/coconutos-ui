'use client';
import { useState } from 'react';
import { formatMoney } from '@coconutos/ui';
import { ChangeRequestCard } from '@coconutos/ui/portal';

export default function ChangeRequestDemo() {
  const [state, setState] = useState<'open' | 'approved' | 'declined'>('open');
  return (
    <div className="demo-stack" style={{ maxWidth: 440 }}>
      <ChangeRequestCard
        canApprove
        state={state}
        title="Urdu version of 6 pages"
        description="Translate and lay out six pages in Urdu, right to left, with a language switch in the menu."
        extraCost={formatMoney(180000, 'PKR', { signed: true })}
        extraTime="+6 working days"
        impact="If approved, launch moves from 8 Jan to 18 Jan 2027."
        onApprove={() => setState('approved')}
        onDecline={() => setState('declined')}
        decidedText={state === 'approved' ? 'Approved by you just now' : 'Declined by you just now'}
      />
      <ChangeRequestCard
        title="Extra landing page"
        extraCost="+PKR 60,000"
        extraTime="+2 working days"
        onAsk={() => {}}
        description="Shown to a client user without the approve right."
      />
    </div>
  );
}
