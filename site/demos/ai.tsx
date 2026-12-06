'use client';
import { useState } from 'react';
import { AIDraftCard, AILabel, ChatBubble, SourceChip, SourceList, type AIDraftState } from '@coconutos/ui';

export default function AIDemo() {
  const [state, setState] = useState<AIDraftState>('ready');
  const [draft, setDraft] = useState('Hi Dr. Sana, a gentle reminder that INV-0149 (PKR 45,000) is due on 5 Dec. You can pay by card or bank transfer from the link.');
  return (
    <div className="demo-stack" style={{ maxWidth: 600 }}>
      <AIDraftCard
        state={state}
        draft={draft}
        onDraftChange={(t) => { setDraft(t); setState('edited'); }}
        primaryLabel="Send on WhatsApp"
        refinements={['Shorter', 'More formal', 'In Urdu']}
        onRefine={() => { setState('generating'); setTimeout(() => setState('ready'), 1200); }}
        onStop={() => setState('ready')}
        sources={<SourceList><SourceChip type="Invoice" label="INV-0149" href="#" /><SourceChip type="Client" label="Crescent Clinics" href="#" /></SourceList>}
      />
      <ChatBubble role="user">What does Crescent Clinics owe us?</ChatBubble>
      <ChatBubble role="ai" eyebrow="AI answer">
        PKR 225,000 across two invoices: INV-0149 (PKR 45,000 left, due 5 Dec) and INV-0152 (PKR 180,000, due 16 Dec).
      </ChatBubble>
      <AILabel />
    </div>
  );
}
