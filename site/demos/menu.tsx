'use client';
import { Copy, Download, MoreHorizontal, Send, Trash2 } from 'lucide-react';
import { Button, Menu, MenuCheckboxItem, MenuItem, MenuLabel, MenuSeparator, SubMenu } from '@coconutos/ui';

export default function MenuDemo() {
  return (
    <Menu trigger={<Button trailingIcon={<MoreHorizontal />}>Actions</Button>}>
      <MenuLabel>INV-0142</MenuLabel>
      <MenuItem icon={<Copy />}>Duplicate</MenuItem>
      <MenuItem icon={<Download />} shortcut="D">Download PDF</MenuItem>
      <SubMenu label="Send again" icon={<Send />}>
        <MenuItem description="+92 300 ••• •418">WhatsApp</MenuItem>
        <MenuItem description="accounts@alnoor.pk">Email</MenuItem>
      </SubMenu>
      <MenuCheckboxItem checked>Automatic reminders</MenuCheckboxItem>
      <MenuSeparator />
      <MenuItem tone="danger" icon={<Trash2 />}>Delete</MenuItem>
    </Menu>
  );
}
