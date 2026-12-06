'use client';
import { Download, Info } from 'lucide-react';
import { Button, IconButton, Kbd, Tooltip } from '@coconutos/ui';

export default function TooltipDemo() {
  return (
    <div className="demo-row">
      <Tooltip content="Download as PDF" shortcut="D">
        <IconButton aria-label="Download" icon={<Download />} />
      </Tooltip>
      <Tooltip content="Only Owners and Finance can record payments. Ask Ayesha Khan.">
        <Button softDisabled>Record payment</Button>
      </Tooltip>
      <Tooltip content="Sales tax is worked out per line and rounded to the nearest rupee." side="right">
        <IconButton aria-label="About tax" icon={<Info />} shape="ghost" />
      </Tooltip>
      <span className="demo-muted">Search with <Kbd>⌘</Kbd> <Kbd>K</Kbd></span>
    </div>
  );
}
