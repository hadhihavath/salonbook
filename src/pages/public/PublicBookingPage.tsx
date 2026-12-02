import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, Phone, CheckCircle2, ChevronLeft, AlertCircle } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { computeAvailableSlots, formatTime12h } from '../../engine/availability';
import { Booking, Service } from '../../types/domain';
import {
  addDays,
  formatDateFriendly,
  formatINR,
  getLocalDateStr,
  isValidIndianPhone,
} from '../../utils/format';

export const PublicBookingPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { state, createBooking, switchTenant } = useDemoStore();

  const tenant = state.tenants.find((t) => t.slug === slug) ?? state.tenants[0];
  const branches = state.branches.filter(
    (b) => b.tenantId === tenant.id && b.isActive && b.isOnlineBookingEnabled,
  );
  const categories = state.categories.filter((c) => c.tenantId === tenant.id && c.isActive);
  const services = state.services.filter(
    (s) => s.tenantId === tenant.id && s.isActive && s.isOnlineBookable,
  );
  const staffList = state.staff.filter(
    (s) => s.tenantId === tenant.id && s.isActive && s.isBookable,
  );

  const [selectedBranchId, setSelectedBranchId] = useState(branches[0]?.id ?? '');
  const activeBranchId = branches.some((b) => b.id === selectedBranchId)
    ? selectedBranchId
    : branches[0]?.id ?? '';
  const activeBranch = branches.find((b) => b.id === activeBranchId);

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string | 'any'>('any');
  const [selectedDate, setSelectedDate] = useState<string>(getLocalDateStr());
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const dateChoices = useMemo(() => {
    const today = getLocalDateStr();
    return Array.from({ length: 7 }, (_, i) => addDays(today, i));
  }, []);

  const eligibleStaffForService = useMemo(() => {
    if (!selectedService) return [];
    return staffList.filter(
      (st) =>
        st.branchIds.includes(activeBranchId) &&
        selectedService.eligibleStaffIds.includes(st.id),
    );
  }, [selectedService, staffList, activeBranchId]);

  const availableSlots = useMemo(() => {
    if (!selectedService || !activeBranchId) return [];
    return computeAvailableSlots({
      branchId: activeBranchId,
      service: selectedService,
      dateStr: selectedDate,
      preferredStaffId: selectedStaffId,
      slotIntervalMinutes: tenant.policy.slotIntervalMinutes,
      allStaff: staffList,
      businessHours: state.businessHours,
      closures: state.closures,
      staffSchedules: state.staffSchedules,
      staffBreaks: state.staffBreaks,
      staffLeaves: state.staffLeaves,
      bookings: state.bookings,
    });
  }, [
    selectedService,
    activeBranchId,
    selectedDate,
    selectedStaffId,
    tenant.policy.slotIntervalMinutes,
    staffList,
    state.businessHours,
    state.closures,
    state.staffSchedules,
    state.staffBreaks,
    state.staffLeaves,
    state.bookings,
  ]);

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedService || !activeBranchId || !selectedTime) return;
    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!isValidIndianPhone(customerPhone)) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    const res = createBooking({
      tenantId: tenant.id,
      branchId: activeBranchId,
      serviceId: selectedService.id,
      staffId: selectedStaffId,
      date: selectedDate,
      startTime: selectedTime,
      customerName,
      customerPhone,
      notes,
      source: 'online',
    });

    if (!res.ok || !res.data) {
      setErrorMsg(res.error || 'Unable to confirm slot. Please try another time.');
      return;
    }

    setConfirmedBooking(res.data);
    setStep(5);
  };

  const resetFlow = () => {
    setSelectedService(null);
    setSelectedStaffId('any');
    setSelectedTime('');
    setCustomerName('');
    setCustomerPhone('');
    setNotes('');
    setConfirmedBooking(null);
    setStep(1);
  };

  const assignedStaffName = (staffId: string | null) =>
    staffList.find((s) => s.id === staffId)?.displayName ?? 'Assigned Staff';

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="mx-auto max-w-2xl px-4 h-12 flex items-center justify-between text-xs">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          <button
            onClick={() => {
              switchTenant(tenant.id);
              navigate('/dashboard/calendar');
            }}
            className="font-semibold text-teal-700 hover:text-teal-800"
          >
            Open Salon Calendar →
          </button>
        </div>
      </div>

      {/* Simple Business Header */}
      <div className="bg-white border-b border-slate-200 py-6 px-4">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{tenant.name}</h1>
          {activeBranch && (
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {activeBranch.addressLine1}, {activeBranch.city}
              </span>
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3.5 w-3.5" />
                {activeBranch.phone}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Booking Container */}
      <div className="mx-auto max-w-2xl px-4 mt-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          {branches.length > 1 && step < 5 && (
            <div className="mb-5 flex flex-wrap gap-2">
              {branches.map((br) => (
                <button
                  key={br.id}
                  onClick={() => {
                    setSelectedBranchId(br.id);
                    setSelectedStaffId('any');
                    setSelectedTime('');
                    if (step > 1) setStep(1);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    activeBranchId === br.id
                      ? 'border-teal-700 bg-teal-50 text-teal-800'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {br.name}
                </button>
              ))}
            </div>
          )}

          {step < 5 && (
            <div className="flex items-center gap-2 text-xs font-semibold mb-5 overflow-x-auto">
              {[
                [1, 'Service'],
                [2, 'Staff'],
                [3, 'Time'],
                [4, 'Details'],
              ].map(([num, lbl]) => (
                <button
                  key={num}
                  disabled={Number(num) >= step}
                  onClick={() => setStep(Number(num) as 1 | 2 | 3 | 4)}
                  className={`rounded-full px-3 py-1 transition ${
                    step === num
                      ? 'bg-slate-900 text-white'
                      : Number(num) < step
                        ? 'bg-teal-50 text-teal-800'
                        : 'text-slate-400'
                  }`}
                >
                  {num}. {lbl}
                </button>
              ))}
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-5">
              {categories.map((cat) => {
                const catServices = services.filter((s) => s.categoryId === cat.id);
                if (catServices.length === 0) return null;
                return (
                  <div key={cat.id}>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                      {cat.name}
                    </h2>
                    <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
                      {catServices.map((svc) => (
                        <button
                          key={svc.id}
                          onClick={() => {
                            setSelectedService(svc);
                            setSelectedStaffId('any');
                            setSelectedTime('');
                            setStep(2);
                          }}
                          className="w-full text-left px-4 py-3.5 hover:bg-slate-50 transition flex items-center justify-between gap-4"
                        >
                          <div>
                            <div className="font-semibold text-sm text-slate-900">{svc.name}</div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {svc.durationMinutes} mins
                            </div>
                          </div>
                          <div className="text-sm font-bold text-slate-900 shrink-0">
                            {formatINR(svc.priceMinor)}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && selectedService && (
            <div>
              <h2 className="text-sm font-bold text-slate-900 mb-3">Choose Staff</h2>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    setSelectedStaffId('any');
                    setSelectedTime('');
                    setStep(3);
                  }}
                  className="w-full rounded-xl border border-teal-600 bg-teal-50/50 p-3.5 text-left hover:bg-teal-50"
                >
                  <div className="font-semibold text-sm text-teal-900">Any Available Staff</div>
                  <div className="text-xs text-teal-700">Fastest available time slot</div>
                </button>

                {eligibleStaffForService.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => {
                      setSelectedStaffId(st.id);
                      setSelectedTime('');
                      setStep(3);
                    }}
                    className="w-full rounded-xl border border-slate-200 p-3.5 text-left hover:bg-slate-50 flex items-center justify-between"
                  >
                    <span className="font-semibold text-sm text-slate-900">{st.displayName}</span>
                    <span className="text-xs text-slate-500">{st.roleTitle}</span>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setStep(1)}
                className="mt-4 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                ← Back
              </button>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && selectedService && (
            <div>
              <h2 className="text-sm font-bold text-slate-900 mb-3">Select Date & Time</h2>

              <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
                {dateChoices.map((d, i) => (
                  <button
                    key={d}
                    onClick={() => {
                      setSelectedDate(d);
                      setSelectedTime('');
                    }}
                    className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      selectedDate === d
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : formatDateFriendly(d).split(',')[0]}{' '}
                    <span className="block text-[10px] opacity-75">{d.slice(5)}</span>
                  </button>
                ))}
              </div>

              {availableSlots.length === 0 ? (
                <div className="rounded-xl bg-amber-50 p-4 text-xs text-amber-900">
                  No open slots on this date. Try another day or select “Any Available Staff”.
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot.startTime}
                      onClick={() => {
                        setSelectedTime(slot.startTime);
                        setStep(4);
                      }}
                      className="rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-slate-800 hover:border-teal-600 hover:bg-teal-50 transition"
                    >
                      {formatTime12h(slot.startTime)}
                    </button>
                  ))}
                </div>
              )}

              <button
                onClick={() => setStep(2)}
                className="mt-4 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                ← Back
              </button>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && selectedService && (
            <form onSubmit={handleConfirmBooking} className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-3.5 text-xs flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">{selectedService.name}</div>
                  <div className="text-slate-500 mt-0.5">
                    {formatDateFriendly(selectedDate)} · {formatTime12h(selectedTime)}
                  </div>
                </div>
                <div className="font-bold text-slate-900">
                  {formatINR(selectedService.priceMinor)}
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-800">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Name *
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>Send booking confirmation updates</span>
              </label>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-xs font-semibold text-slate-500"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          )}

          {/* STEP 5 */}
          {step === 5 && confirmedBooking && (
            <div className="text-center py-4 space-y-4">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Confirmed · {confirmedBooking.bookingReference}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {confirmedBooking.services[0].serviceNameSnapshot} with{' '}
                  {assignedStaffName(confirmedBooking.primaryStaffId)} on{' '}
                  {formatDateFriendly(confirmedBooking.date)} at{' '}
                  {formatTime12h(confirmedBooking.startTime)}
                </p>
              </div>

              <div className="flex justify-center gap-2.5 pt-2">
                <button
                  onClick={() => {
                    switchTenant(tenant.id);
                    navigate('/dashboard/calendar');
                  }}
                  className="rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  View in Calendar
                </button>
                <button
                  onClick={resetFlow}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Book Another
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
