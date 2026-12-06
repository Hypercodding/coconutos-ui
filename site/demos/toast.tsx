'use client';
import { Button, useToast } from '@coconutos/ui';

export default function ToastDemo() {
  const toast = useToast();
  return (
    <div className="demo-row">
      <Button onClick={() => toast.success('Invoice sent to Crescent Clinics')}>Success</Button>
      <Button onClick={() => toast.undo('Invoice deleted', () => toast.success('Invoice restored'))}>Undo</Button>
      <Button onClick={() => toast.error('Could not send the invoice', { onRetry: () => toast.success('Sent on retry') })}>Error</Button>
    </div>
  );
}
