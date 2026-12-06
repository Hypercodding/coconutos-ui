'use client';
import { Download, MoreHorizontal, Plus, Send, Trash2 } from 'lucide-react';
import { Button, IconButton } from '@coconutos/ui';

export default function ButtonDemo() {
  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Button variant="primary" leadingIcon={<Send />}>Send invoice</Button>
        <Button>Save draft</Button>
        <Button variant="ghost">Preview</Button>
        <Button variant="brand-outline">Record payment</Button>
        <Button variant="dashed" leadingIcon={<Plus />}>Add line</Button>
      </div>
      <div className="demo-row">
        <Button variant="danger" leadingIcon={<Trash2 />}>Delete invoice</Button>
        <Button variant="danger-outline">Decline</Button>
        <Button variant="ai">Draft with AI</Button>
        <Button variant="soft">Post</Button>
        <Button variant="quiet">Dismiss</Button>
      </div>
      <div className="demo-row">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg" variant="primary">Phone 48</Button>
        <Button size="xl" variant="primary">Hero 52</Button>
      </div>
      <div className="demo-row">
        <Button variant="primary" loading>Sending</Button>
        <Button softDisabled>Needs approval</Button>
        <IconButton aria-label="Download PDF" icon={<Download />} />
        <IconButton aria-label="More actions" icon={<MoreHorizontal />} shape="ghost" />
      </div>
    </div>
  );
}
