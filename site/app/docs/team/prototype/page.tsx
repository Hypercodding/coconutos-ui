import { Suspense } from 'react';
import Link from 'next/link';
import { TeamPlayer } from '@/components/TeamPlayer';

export const metadata = { title: 'Team app prototype' };

export default function TeamPrototypeDocsPage() {
  return (
    <article className="prose prose--full">
      <p className="eyebrow">Team app</p>
      <h1>Prototype</h1>
      <p className="lead">
        The clickable team app. Pick who is signed in: the menu, Today, data and buttons change with the role. Approve a discount, confirm a
        payment, reply to a lead, resolve a ticket or invite someone, then switch roles to see it from the other side. Follow the journeys on the{' '}
        <Link href="/docs/team/flow">team app flow</Link> page.
      </p>
      <Suspense>
        <TeamPlayer />
      </Suspense>
    </article>
  );
}
