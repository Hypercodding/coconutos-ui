import Link from 'next/link';
import { TeamBoard } from '@/components/TeamBoard';

export const metadata = { title: 'Team app screen designs' };

export default function TeamDesignsPage() {
  return (
    <article className="prose prose--full">
      <p className="eyebrow">Team app</p>
      <h1>Screen designs</h1>
      <p className="lead">
        Every team-app screen in this pass, rendered live from the <Link href="/docs/team/prototype">prototype</Link>. Pick a role to see only
        what that person sees, or every role variant the design draws (Today and Dashboard differ by role). Screens marked &quot;view only in this
        pass&quot; are real layouts with few actions; they become fully clickable in the next pass.
      </p>
      <TeamBoard />
    </article>
  );
}
