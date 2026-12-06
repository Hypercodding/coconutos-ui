import Link from 'next/link';
import { DesignBoard } from '@/components/DesignBoard';

export const metadata = { title: 'Portal screen designs' };

export default function DesignsPage() {
  return (
    <article className="prose prose--full">
      <p className="eyebrow">Client portal</p>
      <h1>Screen designs</h1>
      <p className="lead">
        Every portal screen and state, on a phone and on desktop. These are not pictures: each one is the real page built from{' '}
        <code>@coconutos/ui/portal</code>, so the design and the code can&apos;t drift apart. Recipes are in the <Link href="/docs/guides/portal">portal guide</Link>.
      </p>
      <DesignBoard />
    </article>
  );
}
