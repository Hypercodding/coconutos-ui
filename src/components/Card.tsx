import * as React from 'react';
import { cn } from '../lib/cn';

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  /** card: radius 12, padding 16 · panel: radius 16, padding 24 · flush: no padding (lists, tables). */
  variant?: 'card' | 'panel' | 'flush';
  as?: 'div' | 'section' | 'article' | 'aside' | 'li';
  /** Highlighted (selected) border. */
  selected?: boolean;
}

/** White surface with a 1 px border. */
export function Card({ variant = 'card', as: Tag = 'div', selected, className, ...rest }: CardProps) {
  return <Tag className={cn('cos-card', `cos-card--${variant}`, selected && 'cos-card--selected', className)} {...rest} />;
}

export interface CardHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode;
  /** Count after the title: "· 3" in amber when something needs action. */
  count?: React.ReactNode;
  countTone?: 'neutral' | 'warning';
  /** Right side: a link ("All invoices") or button. */
  action?: React.ReactNode;
  /** Heading level. Default h2. */
  level?: 2 | 3;
}

export function CardHeader({ title, count, countTone = 'neutral', action, level = 2, className, ...rest }: CardHeaderProps) {
  const H = `h${level}` as 'h2' | 'h3';
  return (
    <div className={cn('cos-card__header', className)} {...rest}>
      <H className="cos-card__title">
        {title}
        {count != null && <span className={cn('cos-card__count', countTone === 'warning' && 'cos-card__count--warning')}> · {count}</span>}
      </H>
      {action}
    </div>
  );
}

/** Rows separated by thin lines (invoice rows, milestones, updates). */
export function CardList({ className, ...rest }: React.HTMLAttributes<HTMLUListElement>) {
  return <ul className={cn('cos-card-list', className)} {...rest} />;
}

export function CardListItem({ className, ...rest }: React.LiHTMLAttributes<HTMLLIElement>) {
  return <li className={cn('cos-card-list__item', className)} {...rest} />;
}

export interface KeyValueListProps extends React.HTMLAttributes<HTMLDListElement> {
  items: Array<{ label: React.ReactNode; value: React.ReactNode; tone?: 'default' | 'success' | 'danger'; total?: boolean }>;
  /** row: label left, value right · stacked: label above value (contract "In short"). */
  layout?: 'row' | 'stacked';
}

/** Label/value rows. The `total` row is bold with a stronger line above it. */
export function KeyValueList({ items, layout = 'row', className, ...rest }: KeyValueListProps) {
  return (
    <dl className={cn('cos-kv', `cos-kv--${layout}`, className)} {...rest}>
      {items.map((it, i) => (
        <div key={i} className={cn('cos-kv__row', it.total && 'cos-kv__row--total')}>
          <dt>{it.label}</dt>
          <dd className={cn('cos-num', it.tone && it.tone !== 'default' && `cos-kv__value--${it.tone}`)}>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Grey tile with a small label and a strong value: "Extra cost +PKR 180,000". */
export function FactTile({ label, value, className, ...rest }: { label: React.ReactNode; value: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('cos-fact', className)} {...rest}>
      <span className="cos-fact__label">{label}</span>
      <strong className="cos-fact__value cos-num cos-mono">{value}</strong>
    </div>
  );
}
