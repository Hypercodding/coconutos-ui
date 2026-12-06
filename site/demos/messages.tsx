'use client';
import { useState } from 'react';
import { Composer, MessageBubble, MessageThread, RatingScale, ThreadDivider } from '@coconutos/ui/portal';

export default function MessagesDemo() {
  const [rating, setRating] = useState<number | null>(null);
  return (
    <div className="demo-stack" style={{ maxWidth: 420 }}>
      <MessageThread>
        <MessageBubble side="me" time="10:02">The contact form emails are not arriving since yesterday.</MessageBubble>
        <ThreadDivider>Hina Raza picked this up · 10:15</ThreadDivider>
        <MessageBubble side="them" sender="Hina Raza" time="10:40">Found it: the mail password changed. Fixed now, can you send a test?</MessageBubble>
      </MessageThread>
      <Composer variant="message" placeholder="Write a message" onSubmit={() => {}} onAttach={() => {}} />
      <RatingScale value={rating} onChange={setRating} />
    </div>
  );
}
