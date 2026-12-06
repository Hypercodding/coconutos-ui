'use client';
import { Skeleton, Spinner } from '@coconutos/ui';

export default function SkeletonDemo() {
  return (
    <div className="demo-stack" style={{ maxWidth: 480 }}>
      <div className="demo-row">
        <Skeleton shape="circle" width={40} height={40} />
        <div style={{ flex: 1, display: 'grid', gap: 8 }}>
          <Skeleton width="60%" />
          <Skeleton width="35%" />
        </div>
        <Skeleton shape="pill" width={72} />
      </div>
      <Skeleton shape="card" />
      <div className="demo-row"><Spinner label="Loading invoices" /> <span className="demo-muted">Spinner, for actions that take a moment</span></div>
    </div>
  );
}
