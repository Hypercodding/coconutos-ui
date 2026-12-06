import * as React from 'react';
import * as DM from '@radix-ui/react-dropdown-menu';
import { Check, ChevronRight } from 'lucide-react';
import { cn } from '../lib/cn';

/**
 * Action menu (dropdown). Opens below its trigger, 220–300 px wide, 36 px items.
 * Destructive items sit last, under a separator, in red, with a word that says what happens.
 * Items a role can't use are hidden; items blocked by the record's state stay visible, disabled, with the reason.
 *
 * @example
 * <Menu trigger={<IconButton aria-label="Actions for INV-0142" icon={<MoreHorizontal />} shape="ghost" />}>
 *   <MenuItem shortcut="R" onSelect={remind}>Send reminder now</MenuItem>
 *   <MenuItem disabled description="Sent invoices are locked. Void and reissue.">Edit</MenuItem>
 *   <MenuSeparator />
 *   <MenuItem tone="danger" description="Cancels this unpaid invoice and keeps its number.">Void invoice</MenuItem>
 * </Menu>
 */
export interface MenuProps extends React.ComponentPropsWithoutRef<typeof DM.Root> {
  trigger: React.ReactElement;
  /** Accessible name for the menu. */
  label?: string;
  align?: 'start' | 'center' | 'end';
  side?: 'top' | 'right' | 'bottom' | 'left';
  width?: number;
  children: React.ReactNode;
  className?: string;
}

export function Menu({ trigger, label, align = 'start', side = 'bottom', width = 260, children, className, ...root }: MenuProps) {
  return (
    <DM.Root {...root}>
      <DM.Trigger asChild>{trigger}</DM.Trigger>
      <DM.Portal>
        <DM.Content
          aria-label={label}
          align={align}
          side={side}
          sideOffset={6}
          collisionPadding={8}
          className={cn('cos-menu cos-portal-layer', className)}
          style={{ width }}
        >
          {children}
        </DM.Content>
      </DM.Portal>
    </DM.Root>
  );
}

export interface MenuItemProps extends React.ComponentPropsWithoutRef<typeof DM.Item> {
  icon?: React.ReactNode;
  /** Grey line under the label; for disabled items, the reason. */
  description?: React.ReactNode;
  shortcut?: string;
  tone?: 'default' | 'danger';
}

export const MenuItem = React.forwardRef<React.ElementRef<typeof DM.Item>, MenuItemProps>(function MenuItem(
  { icon, description, shortcut, tone = 'default', className, children, ...rest },
  ref,
) {
  return (
    <DM.Item ref={ref} className={cn('cos-menu__item', tone === 'danger' && 'cos-menu__item--danger', className)} {...rest}>
      {icon && <span className="cos-menu__icon">{icon}</span>}
      <span className="cos-menu__text">
        <span className="cos-menu__label">{children}</span>
        {description && <span className="cos-menu__desc">{description}</span>}
      </span>
      {shortcut && <kbd className="cos-kbd">{shortcut}</kbd>}
    </DM.Item>
  );
});

export interface MenuRadioGroupProps extends React.ComponentPropsWithoutRef<typeof DM.RadioGroup> {}
export const MenuRadioGroup = DM.RadioGroup;

export const MenuRadioItem = React.forwardRef<
  React.ElementRef<typeof DM.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DM.RadioItem> & { description?: React.ReactNode }
>(function MenuRadioItem({ className, children, description, ...rest }, ref) {
  return (
    <DM.RadioItem ref={ref} className={cn('cos-menu__item cos-menu__item--radio', className)} {...rest}>
      <span className="cos-menu__text">
        <span className="cos-menu__label">{children}</span>
        {description && <span className="cos-menu__desc">{description}</span>}
      </span>
      <DM.ItemIndicator className="cos-menu__tick">
        <Check aria-hidden="true" />
      </DM.ItemIndicator>
    </DM.RadioItem>
  );
});

export const MenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DM.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DM.CheckboxItem>
>(function MenuCheckboxItem({ className, children, ...rest }, ref) {
  return (
    <DM.CheckboxItem ref={ref} className={cn('cos-menu__item cos-menu__item--radio', className)} {...rest}>
      <span className="cos-menu__text">
        <span className="cos-menu__label">{children}</span>
      </span>
      <DM.ItemIndicator className="cos-menu__tick">
        <Check aria-hidden="true" />
      </DM.ItemIndicator>
    </DM.CheckboxItem>
  );
});

export function MenuLabel({ className, ...rest }: React.ComponentPropsWithoutRef<typeof DM.Label>) {
  return <DM.Label className={cn('cos-menu__group', className)} {...rest} />;
}

export function MenuSeparator({ className, ...rest }: React.ComponentPropsWithoutRef<typeof DM.Separator>) {
  return <DM.Separator className={cn('cos-menu__sep', className)} {...rest} />;
}

export const MenuGroup = DM.Group;

export interface SubMenuProps {
  label: React.ReactNode;
  /** Current value shown under the label: "English", "Working · back at 08:00 tomorrow". */
  description?: React.ReactNode;
  icon?: React.ReactNode;
  width?: number;
  children: React.ReactNode;
}

/** Opens to the right of the parent item (left in RTL). */
export function SubMenu({ label, description, icon, width = 260, children }: SubMenuProps) {
  return (
    <DM.Sub>
      <DM.SubTrigger className="cos-menu__item">
        {icon && <span className="cos-menu__icon">{icon}</span>}
        <span className="cos-menu__text">
          <span className="cos-menu__label">{label}</span>
          {description && <span className="cos-menu__desc">{description}</span>}
        </span>
        <ChevronRight className="cos-menu__chevron" aria-hidden="true" />
      </DM.SubTrigger>
      <DM.Portal>
        <DM.SubContent sideOffset={4} collisionPadding={8} className="cos-menu cos-portal-layer" style={{ width }}>
          {children}
        </DM.SubContent>
      </DM.Portal>
    </DM.Sub>
  );
}
