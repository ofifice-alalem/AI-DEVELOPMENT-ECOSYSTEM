import React from 'react';
import { cn } from '../../src/lib/utils';
import { ChevronLeft, ChevronRight, Inbox, Loader2 } from 'lucide-react';
import { Button } from '../ui';

/* ---------- StatusBadge (unboxed high-contrast ink by default) ---------- */
export type StatusTone = 'active' | 'warning' | 'info' | 'error';

export interface StatusBadgeProps {
  tone: StatusTone;
  label: string;
  boxed?: boolean;
  className?: string;
}

const unboxedTone: Record<StatusTone, string> = {
  active: 'text-status-active',
  warning: 'text-status-warning',
  info: 'text-status-info',
  error: 'text-status-error',
};

const boxedTone: Record<StatusTone, string> = {
  active: 'bg-success-subtle text-success-subtle-foreground border border-success-border',
  warning: 'bg-warning-subtle text-warning-subtle-foreground border border-warning-border',
  info: 'bg-info-subtle text-info-subtle-foreground border border-info-border',
  error: 'bg-destructive-subtle text-destructive-subtle-foreground border border-destructive-border',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ tone, label, boxed = false, className }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 text-xs font-bold whitespace-nowrap',
      boxed ? cn('px-2 py-0.5 rounded-[var(--radius-badge)]', boxedTone[tone]) : unboxedTone[tone],
      className
    )}
  >
    <span className="h-1.5 w-1.5 rounded-[var(--radius-badge)] bg-current shrink-0" />
    <span dir="auto">{label}</span>
  </span>
);

/* ---------- DataTable ---------- */
export interface Column<T> {
  key: string;
  header: string;
  align?: 'start' | 'center' | 'end';
  render: (row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  emptyTitle = 'لا توجد بيانات',
  emptyDescription = 'لم يتم العثور على سجلات مطابقة.',
}: DataTableProps<T>) {
  if (loading) return <LoadingState label="جاري تحميل السجلات..." />;
  if (data.length === 0) return <EmptyState title={emptyTitle} description={emptyDescription} />;

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-border bg-transparent text-muted-foreground">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-4 py-3 text-xs font-bold tracking-wide whitespace-nowrap',
                  col.align === 'center' ? 'text-center' : col.align === 'end' ? 'text-left' : 'text-right'
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={rowKey(row)}
              className={cn(
                'border-b border-border transition-colors table-row-hover',
                idx % 2 === 1 && 'table-row-alt'
              )}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    'px-4 py-3 text-foreground whitespace-nowrap',
                    col.align === 'center' ? 'text-center' : col.align === 'end' ? 'text-left' : 'text-right'
                  )}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Pagination ---------- */
export interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ page, totalPages, totalItems, onPageChange }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-xs text-muted-foreground">
    <p>
      إجمالي السجلات: <span className="font-numeral text-foreground font-bold">{totalItems}</span>
    </p>
    <div className="flex items-center gap-1.5">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="الصفحة السابقة"
      >
        <ChevronRight className="h-3.5 w-3.5" />
        السابق
      </Button>
      <span className="px-3 font-numeral text-foreground">
        {page} / {totalPages}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        aria-label="الصفحة التالية"
      >
        التالي
        <ChevronLeft className="h-3.5 w-3.5" />
      </Button>
    </div>
  </div>
);

/* ---------- EmptyState ---------- */
export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 text-center border border-dashed border-border">
    <Inbox className="h-8 w-8 text-muted-foreground mb-3" />
    <p className="text-sm font-bold text-foreground">{title}</p>
    {description && <p className="text-xs text-muted-foreground mt-1 max-w-sm">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

/* ---------- LoadingState ---------- */
export const LoadingState: React.FC<{ label?: string }> = ({ label = 'جاري التحميل...' }) => (
  <div className="flex items-center justify-center gap-2.5 py-12 text-sm text-muted-foreground border border-border">
    <Loader2 className="h-4 w-4 animate-spin text-primary" />
    <span>{label}</span>
  </div>
);
