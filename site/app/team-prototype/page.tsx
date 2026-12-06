import TeamApp from '@/team/App';
import '@/team/team.css';

export const metadata = { title: 'Team app prototype', robots: { index: false } };

export default function TeamPrototypePage() {
  return <TeamApp />;
}
