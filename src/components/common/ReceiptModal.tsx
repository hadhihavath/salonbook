import React from 'react';
import { Printer, CheckCircle2 } from 'lucide-react';
import { Modal } from './Modal';
import { Booking, Branch, Payment, Tenant } from '../../types/domain';
import { formatDateFriendly, formatINR } from '../../utils/format';
import { formatTime12h } from '../../engine/availability';

interface ReceiptModalProps {
  open: boolean;
  onClose: () => void;
  booking: Booking | null;
  payments: Payment[];
  tenant: Tenant;
  branch?: Branch;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  open,
  onClose,
  booking,
  payments,
  tenant,
  branch,
}) => {
  if (!booking) return null;

  const totalMinor = booking.services.reduce((s, x) => s + x.priceMinorSnapshot, 0);
  const paidMinor = payments
    .filter((p) => p.status === 'recorded')
    .reduce((s, p) => s + p.amountMinor, 0);
  const balanceMinor = Math.max(0, totalMinor - paidMinor);

  return (
    <Modal open={open} onClose={onClose} title="Payment Receipt" maxWidthClass="max-w-md">
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm">
        <div className="text-center border-b border-dashed border-slate-300 pb-3">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-teal-100 text-teal-700 mb-1.5">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <h4 className="font-bold text-slate-900 text-base">{tenant.name}</h4>
          {branch && (
            <p className="text-xs text-slate-500">
              {branch.name} · {branch.addressLine1}, {branch.city}
            </p>
          )}
          <p className="text-xs text-slate-500 mt-0.5">{branch?.phone ?? tenant.phone}</p>
        </div>

        <div className="py-3 space-y-1.5 text-xs border-b border-dashed border-slate-300">
          <div className="flex justify-between">
            <span className="text-slate-500">Booking Ref</span>
            <span className="font-mono font-semibold text-slate-900">
              {booking.bookingReference}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Customer</span>
            <span className="font-medium text-slate-900">{booking.customerNameSnapshot}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Date & Time</span>
            <span className="text-slate-800">
              {formatDateFriendly(booking.date)} · {formatTime12h(booking.startTime)}
            </span>
          </div>
        </div>

        <div className="py-3 border-b border-dashed border-slate-300 space-y-1.5">
          {booking.services.map((s) => (
            <div key={s.id} className="flex justify-between text-xs">
              <span className="text-slate-700">
                {s.serviceNameSnapshot}{' '}
                <span className="text-slate-400">({s.durationMinutesSnapshot}m)</span>
              </span>
              <span className="font-semibold text-slate-900">
                {formatINR(s.priceMinorSnapshot)}
              </span>
            </div>
          ))}
        </div>

        <div className="py-3 space-y-1.5 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Service Total</span>
            <span className="font-semibold text-slate-900">{formatINR(totalMinor)}</span>
          </div>
          <div className="flex justify-between text-emerald-700 font-medium">
            <span>Total Paid</span>
            <span>{formatINR(paidMinor)}</span>
          </div>
          <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
            <span>Balance Due</span>
            <span className={balanceMinor > 0 ? 'text-rose-600' : 'text-emerald-700'}>
              {formatINR(balanceMinor)}
            </span>
          </div>
        </div>

        {payments.length > 0 && (
          <div className="mt-2 pt-2 border-t border-slate-200 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Payment Breakdown
            </p>
            {payments.map((p) => (
              <div key={p.id} className="flex justify-between text-[11px] text-slate-600">
                <span>
                  {p.method.toUpperCase()} {p.reference ? `(${p.reference})` : ''}
                </span>
                <span>{formatINR(p.amountMinor)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-end gap-2 print:hidden">
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
        >
          <Printer className="h-3.5 w-3.5" />
          Print Receipt
        </button>
        <button
          onClick={onClose}
          className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Close
        </button>
      </div>
    </Modal>
  );
};
