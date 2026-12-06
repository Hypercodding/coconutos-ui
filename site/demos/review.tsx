'use client';
import { ApprovalChips, CommentCard, Composer } from '@coconutos/ui/portal';

export default function ReviewDemo() {
  return (
    <div className="demo-stack" style={{ maxWidth: 420 }}>
      <ApprovalChips approvers={[{ name: 'Ali Raza', state: 'approved', date: '30 Nov' }, { name: 'Dr. Sana Mir', you: true, state: 'waiting' }]} rounds="Changes round 2 of 2 included" />
      <CommentCard
        comment={{
          id: 'c1', author: 'Ali Raza', kind: 'colleague', meta: '30 Nov, 11:20', body: 'Can the Book button be green, like our signboard?',
          replies: [{ id: 'r1', author: 'Sara Javed', kind: 'studio', meta: 'Coconut Studio · 30 Nov', body: 'Yes, we will match your signboard green in the build.' }],
        }}
      />
      <CommentCard comment={{ id: 'c2', author: 'Dr. Sana Mir', kind: 'self', meta: 'today, 09:05', body: 'Please show the Saturday timings too: 10:00–16:00.' }} onEdit={() => {}} onDelete={() => {}} />
      <Composer onSubmit={(text) => alert(`Posted: ${text}`)} />
    </div>
  );
}
