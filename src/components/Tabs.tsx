import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import * as RadioPrimitive from '@radix-ui/react-radio-group';
import { cn } from '../lib/cn';

/**
 * Tabs. `variant="underline"` for page sections, `variant="pill"` for quick filters inside a card.
 * @example
 * <Tabs defaultValue="all" variant="underline">
 *   <TabsList aria-label="Invoices">
 *     <TabsTrigger value="all" count={42}>All</TabsTrigger>
 *     <TabsTrigger value="overdue" count={3} countTone="danger">Overdue</TabsTrigger>
 *   </TabsList>
 *   <TabsContent value="all">…</TabsContent>
 * </Tabs>
 */
export interface TabsProps extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root> {
  variant?: 'underline' | 'pill';
}

const TabsVariant = React.createContext<'underline' | 'pill'>('underline');

export function Tabs({ variant = 'underline', className, ...rest }: TabsProps) {
  return (
    <TabsVariant.Provider value={variant}>
      <TabsPrimitive.Root className={cn('cos-tabs', className)} {...rest} />
    </TabsVariant.Provider>
  );
}

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(function TabsList({ className, ...rest }, ref) {
  const variant = React.useContext(TabsVariant);
  return <TabsPrimitive.List ref={ref} className={cn('cos-tabs__list', `cos-tabs__list--${variant}`, className)} {...rest} />;
});

export interface TabsTriggerProps extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> {
  /** Count badge after the label. */
  count?: number;
  /** Red count only for overdue (design rule). */
  countTone?: 'neutral' | 'danger';
  icon?: React.ReactNode;
}

export const TabsTrigger = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Trigger>, TabsTriggerProps>(function TabsTrigger(
  { className, children, count, countTone = 'neutral', icon, ...rest },
  ref,
) {
  const variant = React.useContext(TabsVariant);
  return (
    <TabsPrimitive.Trigger ref={ref} className={cn('cos-tabs__tab', `cos-tabs__tab--${variant}`, className)} {...rest}>
      {icon}
      {children}
      {count != null && <span className={cn('cos-tabs__count', `cos-tabs__count--${countTone}`, 'cos-num')}>{count}</span>}
    </TabsPrimitive.Trigger>
  );
});

export const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(function TabsContent({ className, ...rest }, ref) {
  return <TabsPrimitive.Content ref={ref} className={cn('cos-tabs__panel', className)} {...rest} />;
});

export interface SegmentedOption {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps
  extends Omit<React.ComponentPropsWithoutRef<typeof RadioPrimitive.Root>, 'children' | 'orientation'> {
  /** 2 to 4 choices that switch a view. More than 4: use tabs or a select. */
  options: SegmentedOption[];
  'aria-label': string;
}

export const SegmentedControl = React.forwardRef<React.ElementRef<typeof RadioPrimitive.Root>, SegmentedControlProps>(
  function SegmentedControl({ options, className, ...rest }, ref) {
    return (
      <RadioPrimitive.Root ref={ref} orientation="horizontal" className={cn('cos-segmented', className)} {...rest}>
        {options.map((o) => (
          <RadioPrimitive.Item
            key={o.value}
            value={o.value}
            disabled={o.disabled}
            className={cn('cos-segmented__item', o.icon ? 'cos-segmented__item--icon' : null)}
          >
            {o.icon}
            {o.label}
          </RadioPrimitive.Item>
        ))}
      </RadioPrimitive.Root>
    );
  },
);
