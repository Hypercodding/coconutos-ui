'use client';
import { ActionCard } from '@coconutos/ui/portal';

export default function ActionCardDemo() {
  return (
    <div className="cos-p-action-grid">
      <ActionCard title="Approve Home page design v2" meta="Website · sent 29 Nov · Ali Raza approved, you're next" due="Due 3 Dec" ctaLabel="Review" ctaVariant="primary" href="#review" />
      <ActionCard title="Change request: Urdu pages" meta="+PKR 180,000 · +6 working days" due="Decide by 4 Dec" ctaLabel="Decide" href="#cr" />
      <ActionCard title="Pay PKR 45,000 left on INV-0149" meta="Photography day · part paid" due="Due 5 Dec" ctaLabel="Pay" href="#pay" />
    </div>
  );
}
