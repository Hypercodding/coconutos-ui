'use client';
import { formatMoney } from '@coconutos/ui';
import {
  BackLink, ChangeRequestCard, MilestoneList, PortalPageHeader, PortalSection, PortalShell, TodoList, TodoRow, portalNav, type Milestone,
} from '@coconutos/ui/portal';

const milestones: Milestone[] = [
  { name: 'Discovery and sitemap', date: 'Finished 6 Nov', status: 'Done', tone: 'success' },
  { name: 'Design', date: 'Planned 28 Nov', status: 'Waiting for you', tone: 'warning' },
  { name: 'Build', date: 'Due 19 Dec', status: 'Not started', tone: 'neutral' },
  { name: 'Launch', date: 'Planned 8 Jan 2027', status: 'Not started', tone: 'neutral' },
];

export default function ProjectPage() {
  return (
    <PortalShell brand={{ name: 'Coconut Studio' }} clientName="Crescent Clinics" user={{ name: 'Dr. Sana Mir', initials: 'SM', role: 'Client Admin', isAdmin: true }} nav={portalNav((k) => `#${k}`)} active="projects">
      <PortalPageHeader back={<BackLink href="#projects">Projects</BackLink>} title="Crescent Clinics website" description={<>Project manager: Sara Javed · <a href="#m">Message</a></>} />
      <PortalSection title="Change requests" count="1 to decide">
        <ChangeRequestCard
          canApprove
          title="Urdu version of 6 pages"
          description="Translate and lay out six pages in Urdu, right to left."
          extraCost={formatMoney(180000, 'PKR', { signed: true })}
          extraTime="+6 working days"
          impact="If approved, launch moves from 8 Jan to 18 Jan 2027."
        />
      </PortalSection>
      <PortalSection title="Milestones"><MilestoneList items={milestones} /></PortalSection>
      <PortalSection title="To-dos">
        <TodoList>
          <TodoRow title="Approve Home page design v2" meta="You · waiting since 29 Nov" mine />
          <TodoRow title="Send doctor photos" meta="You · due 3 Dec" mine onToggle={() => {}} />
          <TodoRow title="Confirm Saturday timings" meta="Ali Raza · done 30 Nov" done />
        </TodoList>
      </PortalSection>
    </PortalShell>
  );
}
