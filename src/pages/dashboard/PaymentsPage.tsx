import React, { useState } from 'react';
import { Receipt } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { Booking, PaymentMethod } from '../../types/domain';
import { formatDateFriendly, formatINR } from '../../utils/format';
import { Modal } from '../../components/common/Modal';
import { ReceiptModal } from '../../components/common/ReceiptModal';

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
    return { totalMinor, paidMinor, balanceMinor, payStatus };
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
      <h1 className="text-xl font-bold text-slate-900">Payments</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Collected</div>
          <div className="mt-1 text-2xl font-bold text-emerald-700">
            {formatINR(totalCollectedMinor)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Unpaid Balance</div>
          <div className="mt-1 text-2xl font-bold text-amber-700">
            {formatINR(totalOutstandingMinor)}
          </div>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">By Method</div>
          <div className="mt-1.5 flex flex-wrap gap-2 text-xs font-semibold text-slate-700">
            {(['upi', 'cash', 'card'] as PaymentMethod[]).map((m) => {
              const sum = tenantPayments
                .filter((p) => p.method === m && p.status === 'recorded')
                .reduce((a, p) => a + p.amountMinor, 0);
              return (
                <span key={m}>
                  {m.toUpperCase()}: {formatINR(sum)}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Paid</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {billableBookings.map((bk) => {
              const { totalMinor, paidMinor, balanceMinor, payStatus } = getBookingTotals(bk);
              return (
                <tr key={bk.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{bk.customerNameSnapshot}</div>
                    <div className="text-slate-500">{bk.services[0]?.serviceNameSnapshot}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                    {formatDateFriendly(bk.date)}
                  </td>
                  <td className="px-4 py-3 font-medium">{formatINR(totalMinor)}</td>
                  <td className="px-4 py-3 font-medium text-emerald-700">
                    {formatINR(paidMinor)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        payStatus === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : payStatus === 'Partial'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {payStatus}
                      {balanceMinor > 0 ? ` (${formatINR(balanceMinor)})` : ''}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                    {can('payment.record') && balanceMinor > 0 && (
                      <button
                        onClick={() => openPayModal(bk)}
                        className="rounded-lg bg-teal-700 px-3 py-1.5 font-semibold text-white hover:bg-teal-800"
                      >
                        Collect
                      </button>
                    )}
                    <button
                      onClick={() => setReceiptBooking(bk)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-600 hover:bg-slate-50"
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

      <Modal
        open={Boolean(payBooking)}
        onClose={() => setPayBooking(null)}
        title={`Collect Payment · ${payBooking?.customerNameSnapshot ?? ''}`}
      >
        <form onSubmit={handleRecordPayment} className="space-y-3.5 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Amount (₹)</label>
            <input
              type="number"
              min={1}
              required
              value={amountRupees}
              onChange={(e) => setAmountRupees(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold"
            />
          </div>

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

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Reference (Optional)</label>
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="UPI / POS ref"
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
              className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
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
