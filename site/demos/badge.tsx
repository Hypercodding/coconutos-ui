'use client';
import { Badge, Chip, StatusDot } from '@coconutos/ui';

export default function BadgeDemo() {
  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Badge tone="success" dot>Paid</Badge>
        <Badge tone="warning">Part paid</Badge>
        <Badge tone="danger">Overdue 7 days</Badge>
        <Badge tone="info">Being checked</Badge>
        <Badge>Draft</Badge>
        <Badge tone="ai">AI</Badge>
        <Badge tone="success" size="dense">Dense</Badge>
      </div>
      <div className="demo-row">
        <Chip label="Status" value="Overdue" onRemove={() => {}} />
        <Chip label="Client" value="Crescent Clinics" onRemove={() => {}} />
        <Chip variant="tag" value="Retainer" />
        <span className="demo-row" style={{ gap: 6 }}><StatusDot color="var(--cos-color-accent)" /> Online</span>
      </div>
    </div>
  );
}
