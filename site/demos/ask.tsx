'use client';
import { useState } from 'react';
import { AIAnswerCard, AskCard } from '@coconutos/ui/portal';

export default function AskDemo() {
  const [asked, setAsked] = useState<string | null>(null);
  return (
    <div className="demo-stack" style={{ maxWidth: 420 }}>
      <AskCard
        onAsk={setAsked}
        suggestions={['What do we owe?', "What's waiting for me?"]}
        helper="Answers come only from your own projects, files and invoices."
      />
      {asked && (
        <AIAnswerCard sources={[{ label: 'INV-0149', href: '#' }, { label: 'INV-0152', href: '#' }]} onFeedback={() => {}}>
          You owe PKR 225,000: PKR 45,000 left on INV-0149 (due 5 Dec) and PKR 180,000 on INV-0152 (due 16 Dec).
        </AIAnswerCard>
      )}
    </div>
  );
}
