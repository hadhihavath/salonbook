import React from 'react';
import { BookingStatus, SubscriptionStatus, TenantStatus, WalkInStatus } from '../../types/domain';

type AnyStatus = BookingStatus | WalkInStatus | TenantStatus | SubscriptionStatus | string;

const STATUS_STYLES: Record<string, string> = {
  confirmed: 'bg-sky-50 text-sky-700 border-sky-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  checked_in: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  in_service: 'bg-teal-50 text-teal-700 border-teal-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
  no_show: 'bg-rose-50 text-rose-700 border-rose-200',
  waiting: 'bg-amber-50 text-amber-700 border-amber-200',
  called: 'bg-violet-50 text-violet-700 border-violet-200',
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  trial: 'bg-sky-50 text-sky-700 border-sky-200',
  trialing: 'bg-sky-50 text-sky-700 border-sky-200',
  past_due: 'bg-orange-50 text-orange-700 border-orange-200',
  suspended: 'bg-rose-50 text-rose-700 border-rose-200',
  expired: 'bg-rose-50 text-rose-700 border-rose-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  failed: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const StatusBadge: React.FC<{ status: AnyStatus; className?: string }> = ({
  status,
  className = '',
}) => {
  const style =
    STATUS_STYLES[status] ?? 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize whitespace-nowrap ${style} ${className}`}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
};
