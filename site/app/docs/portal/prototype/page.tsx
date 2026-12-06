import { Suspense } from 'react';
import Link from 'next/link';
import { PrototypePlayer } from '@/components/PrototypePlayer';

export const metadata = { title: 'Portal prototype' };

export default function PrototypeDocsPage() {
  return (
    <article className="prose prose--full">
      <p className="eyebrow">Client portal</p>
      <h1>Prototype</h1>
      <p className="lead">
        A clickable client portal. Approve the design, decide the change request, pay an invoice, accept the quote, sign the contract or
        raise a request: every step works, and what you do shows up on the other screens. Follow the journeys on the{' '}
        <Link href="/docs/portal/flow">portal flow</Link> page.
      </p>
      <Suspense>
        <PrototypePlayer />
      </Suspense>
    </article>
  );
}
