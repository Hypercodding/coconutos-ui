import * as React from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/cn';
import { Checkbox } from './Checkbox';
import { Skeleton } from './Skeleton';
import { Tooltip } from './Tooltip';

export type SortDirection = 'asc' | 'desc';
export interface SortState {
  key: string;
  direction: SortDirection;
}

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  /** Cell content. Default: row[key]. Return null/undefined/'' for an em dash. */
  cell?: (row: T) => React.ReactNode;
  /** Numbers are right-aligned with tabular figures (design rule). */
  align?: 'start' | 'end' | 'center';
  /** 'number' = right aligned, tabular, semibold, nowrap. 'id' = semibold. 'muted' = secondary text. */
  kind?: 'text' | 'number' | 'id' | 'muted' | 'date';
  width?: number | string;
  sortable?: boolean;
  /** Tooltip for empty cells in this column ("No reminder sent yet"). */
  emptyReason?: string;
  /** Header text for screen readers when the visible header is empty. */
  srHeader?: string;
}

export interface DataTableProps<T> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  /** Accessible name of the table, e.g. "Invoices". */
  label: string;
  /** Selection checkboxes in the first column. */
  selectable?: boolean;
  selected?: Set<string>;
  onSelectedChange?: (ids: Set<string>) => void;
  /** Label for a row's checkbox: "Select INV-0128". */
  rowLabel?: (row: T) => string;
  /** One sort at a time (design rule). */
  sort?: SortState | null;
  onSortChange?: (sort: SortState) => void;
  /** Row ⋯ menu; return a <Menu>. */
  rowActions?: (row: T) => React.ReactNode;
  onRowClick?: (row: T) => void;
  /** Show skeleton rows with the same column widths. */
  loading?: boolean;
  loadingRows?: number;
  /** Shown when rows is empty and not loading. Use <EmptyState>. */
  empty?: React.ReactNode;
  /** 48 px rows (default) or 40 px compact. */
  density?: 'default' | 'compact';
  /** Keeps the first data column visible while the table scrolls sideways. */
  pinFirstColumn?: boolean;
  /** Toolbar above (filters) and footer below (pagination) live inside the same card. */
  toolbar?: React.ReactNode;
  bulkBar?: React.ReactNode;
  footer?: React.ReactNode;
}

const EMPTY = '—';

/** Data table in a card: 48 px rows, numbers right-aligned, one sort, empty cells show a dash with a reason. */
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  label,
  selectable,
  selected,
  onSelectedChange,
  rowLabel,
  sort,
  onSortChange,
  rowActions,
  onRowClick,
  loading,
  loadingRows = 6,
  empty,
  density = 'default',
  pinFirstColumn,
  toolbar,
  bulkBar,
  footer,
  className,
  ...rest
}: DataTableProps<T>) {
  const sel = selected ?? new Set<string>();
  const ids = rows.map(getRowId);
  const allOn = ids.length > 0 && ids.every((id) => sel.has(id));
  const someOn = ids.some((id) => sel.has(id));
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [edges, setEdges] = React.useState({ start: false, end: false });

  const measure = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const x = Math.abs(el.scrollLeft);
    setEdges({ start: x > 1, end: max - x > 1 });
  }, []);
  React.useEffect(() => {
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && scrollRef.current) ro.observe(scrollRef.current);
    return () => ro?.disconnect();
  }, [measure, rows.length]);

  const toggleAll = () => {
    const next = new Set(sel);
    if (allOn) ids.forEach((id) => next.delete(id));
    else ids.forEach((id) => next.add(id));
    onSelectedChange?.(next);
  };
  const toggle = (id: string) => {
    const next = new Set(sel);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectedChange?.(next);
  };

  const renderCell = (c: Column<T>, row: T) => {
    const v = c.cell ? c.cell(row) : (row as Record<string, unknown>)[c.key];
    if (v === null || v === undefined || v === '') {
      return c.emptyReason ? (
        <Tooltip content={c.emptyReason}>
          <span className="cos-table__empty" tabIndex={0} aria-label={`Not set: ${c.emptyReason}`}>
            {EMPTY}
          </span>
        </Tooltip>
      ) : (
        <span className="cos-table__empty" aria-label="Not set">
          {EMPTY}
        </span>
      );
    }
    return v as React.ReactNode;
  };

  const showEmpty = !loading && rows.length === 0;

  return (
    <div className={cn('cos-table-card', className)} {...rest}>
      {toolbar}
      {bulkBar}
      <div className="cos-table-frame">
      <span className={cn('cos-table__fade cos-table__fade--start', edges.start && 'cos-table__fade--on')} aria-hidden="true" />
      <span className={cn('cos-table__fade cos-table__fade--end', edges.end && 'cos-table__fade--on')} aria-hidden="true" />
      <div
        ref={scrollRef}
        className={cn('cos-table-scroll', edges.start && 'cos-table-scroll--start', edges.end && 'cos-table-scroll--end')}
        onScroll={measure}
        role={edges.start || edges.end ? 'region' : undefined}
        aria-label={edges.start || edges.end ? `${label}, scrolls sideways` : undefined}
        tabIndex={edges.start || edges.end ? 0 : undefined}
      >
        <table className={cn('cos-table', `cos-table--${density}`, pinFirstColumn && 'cos-table--pinned')} aria-label={label} aria-busy={loading || undefined}>
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className="cos-table__select">
                  <Checkbox
                    aria-label="Select all on this page"
                    checked={allOn ? true : someOn ? 'indeterminate' : false}
                    onCheckedChange={toggleAll}
                    disabled={rows.length === 0}
                  />
                </th>
              )}
              {columns.map((c) => {
                const isSorted = sort?.key === c.key;
                const ariaSort = c.sortable ? (isSorted ? (sort!.direction === 'asc' ? 'ascending' : 'descending') : 'none') : undefined;
                const align = c.align ?? (c.kind === 'number' ? 'end' : 'start');
                return (
                  <th key={c.key} scope="col" aria-sort={ariaSort} className={cn(`cos-table__cell--${align}`)} style={{ width: c.width }}>
                    {c.sortable ? (
                      <button
                        type="button"
                        className={cn('cos-table__sort', isSorted && 'cos-table__sort--active')}
                        onClick={() => onSortChange?.({ key: c.key, direction: isSorted && sort!.direction === 'asc' ? 'desc' : 'asc' })}
                      >
                        {c.header}
                        {isSorted ? sort!.direction === 'asc' ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" /> : <ArrowUpDown aria-hidden="true" />}
                      </button>
                    ) : (
                      c.header || (c.srHeader ? <span className="cos-sr-only">{c.srHeader}</span> : null)
                    )}
                  </th>
                );
              })}
              {rowActions && (
                <th scope="col" className="cos-table__actions">
                  <span className="cos-sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: loadingRows }, (_, i) => (
                <tr key={`sk-${i}`} aria-hidden="true">
                  {selectable && (
                    <td className="cos-table__select">
                      <Skeleton shape="box" />
                    </td>
                  )}
                  {columns.map((c, ci) => (
                    <td key={c.key} className={cn(`cos-table__cell--${c.align ?? (c.kind === 'number' ? 'end' : 'start')}`)}>
                      <Skeleton width={c.kind === 'number' ? 80 : `${[60, 45, 70, 52, 64][(i + ci) % 5]}%`} style={c.kind === 'number' ? { marginInlineStart: 'auto' } : undefined} />
                    </td>
                  ))}
                  {rowActions && <td />}
                </tr>
              ))}
            {!loading &&
              rows.map((row) => {
                const id = getRowId(row);
                const isSel = sel.has(id);
                return (
                  <tr
                    key={id}
                    aria-selected={selectable ? isSel : undefined}
                    className={cn(isSel && 'cos-table__row--selected', onRowClick && 'cos-table__row--clickable')}
                    onClick={onRowClick ? (e) => {
                      if ((e.target as HTMLElement).closest('button, a, input, [role="checkbox"], [role="menuitem"]')) return;
                      onRowClick(row);
                    } : undefined}
                  >
                    {selectable && (
                      <td className="cos-table__select">
                        <Checkbox aria-label={rowLabel ? rowLabel(row) : `Select row ${id}`} checked={isSel} onCheckedChange={() => toggle(id)} />
                      </td>
                    )}
                    {columns.map((c) => (
                      <td
                        key={c.key}
                        className={cn(`cos-table__cell--${c.align ?? (c.kind === 'number' ? 'end' : 'start')}`, c.kind && `cos-table__cell--${c.kind}`)}
                      >
                        {renderCell(c, row)}
                      </td>
                    ))}
                    {rowActions && <td className="cos-table__actions">{rowActions(row)}</td>}
                  </tr>
                );
              })}
          </tbody>
        </table>
        {showEmpty && <div className="cos-table__empty-state">{empty ?? 'Nothing here yet.'}</div>}
      </div>
      </div>
      {footer}
    </div>
  );
}

/** Filter bar above a table: search, removable filter chips, "+ Add filter", "Clear all", view buttons. */
export function TableToolbar({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div role="toolbar" className={cn('cos-table-toolbar', className)} {...rest} />;
}

export interface BulkBarProps extends React.HTMLAttributes<HTMLDivElement> {
  count: number;
  /** Sum of the selection: "PKR 610,000". */
  summary?: React.ReactNode;
  /** Action buttons (size="sm"). */
  actions?: React.ReactNode;
  /** "Select all 13 matching" */
  onSelectAllMatching?: () => void;
  totalMatching?: number;
  onClear: () => void;
}

/** Sticky green bar when rows are selected. */
export function BulkBar({ count, summary, actions, onSelectAllMatching, totalMatching, onClear, className, ...rest }: BulkBarProps) {
  if (count === 0) return null;
  return (
    <div role="toolbar" aria-label="Bulk actions" className={cn('cos-bulkbar', className)} {...rest}>
      <span>
        <strong>{count} selected</strong>
        {summary && <span className="cos-bulkbar__sum cos-num"> · {summary}</span>}
      </span>
      {actions && <span className="cos-bulkbar__divider" aria-hidden="true" />}
      {actions}
      <span className="cos-bulkbar__end">
        {onSelectAllMatching && totalMatching != null && totalMatching > count && (
          <button type="button" className="cos-bulkbar__link" onClick={onSelectAllMatching}>
            Select all {totalMatching} matching
          </button>
        )}
        <button type="button" className="cos-bulkbar__clear" onClick={onClear}>
          Clear selection
        </button>
      </span>
    </div>
  );
}

export interface PaginationProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizes?: number[];
  /** Noun for the summary: "1–8 of 13 invoices". */
  noun?: string;
  /** Extra text after the summary: "PKR 1,712,000 on this page". */
  extra?: React.ReactNode;
}

export function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange, pageSizes = [25, 50, 100], noun = 'rows', extra, className, ...rest }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const list = pageList(page, pages);
  const sizeId = React.useId();
  return (
    <div className={cn('cos-pagination', className)} {...rest}>
      <span className="cos-num">
        {from}–{to} of {total} {noun}
        {extra && <> · {extra}</>}
      </span>
      {onPageSizeChange && (
        <span className="cos-pagination__size">
          <label htmlFor={sizeId}>Rows per page</label>
          <select id={sizeId} value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))}>
            {pageSizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </span>
      )}
      <nav aria-label="Pages" className="cos-pagination__pages">
        <button type="button" className="cos-pagination__btn" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft aria-hidden="true" />
        </button>
        {list.map((p, i) =>
          p === '…' ? (
            <span key={`gap-${i}`} className="cos-pagination__gap" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              className="cos-pagination__btn cos-num"
              aria-current={p === page ? 'page' : undefined}
              aria-label={`Page ${p}`}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          ),
        )}
        <button type="button" className="cos-pagination__btn" aria-label="Next page" disabled={page >= pages} onClick={() => onPageChange(page + 1)}>
          <ChevronRight aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}

function pageList(page: number, pages: number): Array<number | '…'> {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const out: Array<number | '…'> = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);
  if (start > 2) out.push('…');
  for (let i = start; i <= end; i++) out.push(i);
  if (end < pages - 1) out.push('…');
  out.push(pages);
  return out;
}
