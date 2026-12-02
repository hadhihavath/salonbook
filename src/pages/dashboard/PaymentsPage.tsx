import React, { useState } from 'react';
import { CreditCard, Receipt, IndianRupee, CheckCircle2 } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { Booking, PaymentMethod } from '../../types/domain';
import { formatDateFriendly, formatINR } from '../../utils/format';
import { Modal } from '../../components/common/Modal';
import { ReceiptModal } from '../../components/common/ReceiptModal';
import { StatusBadge } from '../../components/common/StatusBadge';

export const PaymentsPage: React.FC = () => {
  const {
    activeTenant,
    tenantBranches,
    tenantBookings,
    tenantPayments,
    recordPayment,
    can,
  } = useDemoStore();

  const [payBooking, setPayBooking] = useState<Booking | null>(null);
  const [amountRupees, setAmountRupees] = useState<number>(0);
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [reference, setReference] = useState('');
  const [receiptBooking, setReceiptBooking] = useState<Booking | null>(null);

  const billableBookings = tenantBookings.filter(
    (b) => b.status !== 'cancelled' && b.status !== 'no_show',
  );

  const getBookingTotals = (bk: Booking) => {
    const totalMinor = bk.services.reduce((a, s) => a + s.priceMinorSnapshot, 0);
    const payments = tenantPayments.filter(
      (p) => p.bookingId === bk.id && p.status === 'recorded',
    );
    const paidMinor = payments.reduce((a, p) => a + p.amountMinor, 0);
    const balanceMinor = Math.max(0, totalMinor - paidMinor);
    const payStatus =
      paidMinor === 0 ? 'Unpaid' : balanceMinor > 0 ? 'Partial' : 'Paid';
    return { totalMinor, paidMinor, balanceMinor, payStatus, payments };
  };

  const totalCollectedMinor = tenantPayments
    .filter((p) => p.status === 'recorded')
    .reduce((a, p) => a + p.amountMinor, 0);

  const totalOutstandingMinor = billableBookings.reduce(
    (a, b) => a + getBookingTotals(b).balanceMinor,
    0,
  );

  const openPayModal = (bk: Booking) => {
    const { balanceMinor } = getBookingTotals(bk);
    setPayBooking(bk);
    setAmountRupees(balanceMinor / 100);
    setMethod('upi');
    setReference('');
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payBooking) return;
    const res = recordPayment({
      bookingId: payBooking.id,
      amountMinor: Math.round(Number(amountRupees) * 100),
      method,
      reference,
    });
    if (res.ok) setPayBooking(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Payments & Shop Receipts
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Record full or partial Cash, UPI, and Card settlements received at the shop
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500 flex items-center justify-between">
            <span>Total Collected (All Recorded)</span>
            <IndianRupee className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-emerald-700">
            {formatINR(totalCollectedMinor)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500 flex items-center justify-between">
            <span>Pending / Unpaid Balance</span>
            <CreditCard className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-amber-700">
            {formatINR(totalOutstandingMinor)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500 flex items-center justify-between">
            <span>UPI vs Cash vs Card</span>
            <CheckCircle2 className="h-4 w-4 text-teal-700" />
          </div>
          <div className="mt-2 flex gap-2 text-xs font-semibold text-slate-700">
            {(['upi', 'cash', 'card'] as PaymentMethod[]).map((m) => {
              const sum = tenantPayments
                .filter((p) => p.method === m && p.status === 'recorded')
                .reduce((a, p) => a + p.amountMinor, 0);
              return (
                <span key={m} className="rounded-lg bg-slate-100 px-2 py-1">
                  {m.toUpperCase()}: {formatINR(sum)}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Booking Settlement Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
            <tr>
              <th className="px-4 py-3">Booking</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Service Status</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Paid</th>
              <th className="px-4 py-3">Balance</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {billableBookings.map((bk) => {
              const { totalMinor, paidMinor, balanceMinor, payStatus } = getBookingTotals(bk);
              return (
                <tr key={bk.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="font-mono font-bold text-slate-900">{bk.bookingReference}</div>
                    <div className="text-[11px] text-slate-500">{formatDateFriendly(bk.date)}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{bk.customerNameSnapshot}</div>
                    <div className="text-slate-500">{bk.services[0]?.serviceNameSnapshot}</div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={bk.status} />
                  </td>
                  <td className="px-4 py-3 font-semibold">{formatINR(totalMinor)}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">
                    {formatINR(paidMinor)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        payStatus === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : payStatus === 'Partial'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {payStatus} {balanceMinor > 0 ? `(${formatINR(balanceMinor)})` : ''}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                    {can('payment.record') && balanceMinor > 0 && (
                      <button
                        onClick={() => openPayModal(bk)}
                        className="rounded-lg bg-teal-700 px-3 py-1.5 font-bold text-white hover:bg-teal-800"
                      >
                        Record Payment
                      </button>
                    )}
                    <button
                      onClick={() => setReceiptBooking(bk)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Receipt className="h-3.5 w-3.5" /> Receipt
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Record Payment Modal */}
      <Modal
        open={Boolean(payBooking)}
        onClose={() => setPayBooking(null)}
        title={`Record Payment · ${payBooking?.bookingReference ?? ''}`}
        subtitle="Supports partial or full settlement across Cash, UPI, or Card"
      >
        <form onSubmit={handleRecordPayment} className="space-y-3.5 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Amount Received (₹)</label>
            <input
              type="number"
              min={1}
              required
              value={amountRupees}
              onChange={(e) => setAmountRupees(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Payment Method</label>
            <div className="grid grid-cols-4 gap-2">
              {(['upi', 'cash', 'card', 'other'] as PaymentMethod[]).map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setMethod(m)}
                  className={`rounded-lg border py-2 font-bold uppercase ${
                    method === m
                      ? 'border-teal-700 bg-teal-50 text-teal-800'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Reference / Transaction ID (Optional)
            </label>
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g., GPAY-894102 or POS-112"
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPayBooking(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700"
            >
              Save Payment
            </button>
          </div>
        </form>
      </Modal>

      <ReceiptModal
        open={Boolean(receiptBooking)}
        onClose={() => setReceiptBooking(null)}
        booking={receiptBooking}
        payments={
          receiptBooking
            ? tenantPayments.filter((p) => p.bookingId === receiptBooking.id)
            : []
        }
        tenant={activeTenant}
        branch={
          receiptBooking
            ? tenantBranches.find((b) => b.id === receiptBooking.branchId)
            : undefined
        }
      />
    </div>
  );
};
