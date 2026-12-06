'use client';
import { useState } from 'react';
import { MilestoneList, ProjectSummaryCard, TodoList, TodoRow, type Milestone } from '@coconutos/ui/portal';

const pm = { name: 'Sara Javed', role: 'Project manager', whatsappHref: 'https://wa.me/923001234567' };
const milestones: Milestone[] = [
  { name: 'Discovery and sitemap', date: 'Finished 6 Nov', status: 'Done', tone: 'success' },
  { name: 'Design', date: 'Planned 28 Nov', status: 'Waiting for you', tone: 'warning' },
  { name: 'Build', date: 'Due 19 Dec', status: 'Not started', tone: 'neutral' },
];

export default function ProjectCardDemo() {
  const [photos, setPhotos] = useState(false);
  return (
    <div className="demo-stack" style={{ maxWidth: 420 }}>
      <ProjectSummaryCard name="Clinic website" href="#" progress={42} summary="Now: Design, waiting for your approval · Next: Build, due 19 Dec" pm={pm} />
      <MilestoneList items={milestones} />
      <TodoList>
        <TodoRow title="Approve Home page design v2" meta="You · waiting since 29 Nov" mine />
        <TodoRow title="Send doctor photos" meta="You · due 3 Dec" mine done={photos} onToggle={setPhotos} />
        <TodoRow title="Confirm Saturday timings" meta="Ali Raza · done 30 Nov" done />
      </TodoList>
    </div>
  );
}
