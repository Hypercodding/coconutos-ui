'use client';
import { Button } from '@coconutos/ui';
import { ApprovalChips, CommentCard, Composer, PortalHeader, PortalPageHeader, PortalSection, PublicPage, StickyActionBar } from '@coconutos/ui/portal';

export default function ReviewPage() {
  return (
    <PublicPage
      header={<PortalHeader brand={{ name: 'Coconut Studio' }} end={<a href="#dl">Download</a>} />}
      actionBar={
        <StickyActionBar>
          <Button variant="primary" size="xl" fullWidth>Approve this version</Button>
          <Button size="lg" fullWidth>Ask for changes</Button>
        </StickyActionBar>
      }
    >
      <PortalPageHeader eyebrow="Crescent Clinics website · Design milestone" title="Home page design" description="Sent by Sara Javed on 29 Nov 2026" />
      <ApprovalChips approvers={[{ name: 'Ali Raza', state: 'approved', date: '30 Nov' }, { name: 'Dr. Sana Mir', you: true, state: 'waiting' }]} rounds="Changes round 2 of 2 included" />
      <div role="img" aria-label="Home page design v2 preview" style={{ height: 220, borderRadius: 12, border: '1px solid #E4E6E1', background: 'linear-gradient(180deg,#EEF5FA,#F7F8F5)' }} />
      <PortalSection title="Comments" count={2}>
        <CommentCard comment={{ id: 'c1', author: 'Ali Raza', kind: 'colleague', meta: '30 Nov, 11:20', body: 'Can the Book button be green, like our signboard?' }} />
        <CommentCard comment={{ id: 'c2', author: 'Dr. Sana Mir', kind: 'self', meta: 'today, 09:05', body: 'Please show the Saturday timings too.' }} onEdit={() => {}} onDelete={() => {}} />
        <Composer onSubmit={() => {}} />
      </PortalSection>
    </PublicPage>
  );
}
