import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  ChevronLeft,
  Calendar,
  User,
  Sparkles,
  AlertCircle,
  LayoutDashboard,
} from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { computeAvailableSlots, formatTime12h } from '../../engine/availability';
import { Booking, Service } from '../../types/domain';
import { addDays, formatDateFriendly, formatINR, getLocalDateStr, isValidIndianPhone } from '../../utils/format';

export const PublicBookingPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { state, createBooking, switchTenant } = useDemoStore();

  const tenant =
    state.tenants.find((t) => t.slug === slug) ?? state.tenants[0];

  const branches = state.branches.filter(
    (b) => b.tenantId === tenant.id && b.isActive && b.isOnlineBookingEnabled,
  );
  const categories = state.categories.filter(
    (c) => c.tenantId === tenant.id && c.isActive,
  );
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
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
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
    staffList.find((s) => s.id === staffId)?.displayName ?? 'Assigned Stylist';

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="mx-auto max-w-3xl px-4 h-12 flex items-center justify-between text-xs">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Chairly Demo Home</span>
          </button>
          <button
            onClick={() => {
              switchTenant(tenant.id);
              navigate('/dashboard/calendar');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-2.5 py-1 font-semibold text-teal-800 border border-teal-200 hover:bg-teal-100"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>View in Salon Calendar</span>
          </button>
        </div>
      </div>

      {/* Branded Business Header */}
      <div
        className="text-white py-8 px-4"
        style={{
          background: `linear-gradient(135deg, ${tenant.accentColor}, #0f172a)`,
        }}
      >
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs">
                <Sparkles className="h-3 w-3" /> Online Booking Open
              </span>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
                {tenant.name}
              </h1>
              <p className="mt-1 text-sm text-white/85">{tenant.tagline}</p>
            </div>
          </div>

          {activeBranch && (
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/90">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {activeBranch.addressLine1}, {activeBranch.city}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                {activeBranch.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                Open today: 9:30 AM – 9:00 PM
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main Booking Card */}
      <div className="mx-auto max-w-3xl px-4 -mt-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          {/* Branch Selector (if >1 branch) */}
          {branches.length > 1 && step < 5 && (
            <div className="mb-5 pb-4 border-b border-slate-100">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Select Branch
              </label>
              <div className="grid sm:grid-cols-2 gap-2">
                {branches.map((br) => (
                  <button
                    key={br.id}
                    onClick={() => {
                      setSelectedBranchId(br.id);
                      setSelectedStaffId('any');
                      setSelectedTime('');
                      if (step > 1) setStep(1);
                    }}
                    className={`rounded-xl border p-3 text-left transition ${
                      activeBranchId === br.id
                        ? 'border-teal-700 bg-teal-50/70'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900">{br.name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {br.addressLine1}, {br.city}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step Indicator */}
          {step < 5 && (
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-6 overflow-x-auto pb-1">
              {[
                [1, '1. Service'],
                [2, '2. Staff'],
                [3, '3. Date & Time'],
                [4, '4. Details'],
              ].map(([num, lbl]) => (
                <button
                  key={num}
                  disabled={Number(num) >= step}
                  onClick={() => setStep(Number(num) as 1 | 2 | 3 | 4)}
                  className={`whitespace-nowrap rounded-full px-3 py-1 transition ${
                    step === num
                      ? 'bg-slate-900 text-white'
                      : Number(num) < step
                        ? 'bg-teal-50 text-teal-800 hover:bg-teal-100'
                        : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}

          {/* STEP 1: Choose Service */}
          {step === 1 && (
            <div className="space-y-6">
              {categories.map((cat) => {
                const catServices = services.filter((s) => s.categoryId === cat.id);
                if (catServices.length === 0) return null;
                return (
                  <div key={cat.id}>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                      {cat.name}
                    </h2>
                    <div className="space-y-2.5">
                      {catServices.map((svc) => (
                        <div
                          key={svc.id}
                          onClick={() => {
                            setSelectedService(svc);
                            setSelectedStaffId('any');
                            setSelectedTime('');
                            setStep(2);
                          }}
                          className="cursor-pointer rounded-xl border border-slate-200 p-4 hover:border-teal-600 hover:bg-teal-50/30 transition flex items-center justify-between gap-4"
                        >
                          <div>
                            <div className="font-bold text-slate-900 text-sm">{svc.name}</div>
                            <p className="text-xs text-slate-500 mt-0.5">{svc.description}</p>
                            <div className="mt-2 inline-flex items-center gap-2 text-[11px] font-medium text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {svc.durationMinutes} mins
                              </span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-base font-extrabold text-slate-900">
                              {formatINR(svc.priceMinor)}
                            </div>
                            <span className="mt-1 inline-block rounded-lg bg-teal-700 px-3 py-1 text-xs font-semibold text-white">
                              Select
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* STEP 2: Staff Selection */}
          {step === 2 && selectedService && (
            <div>
              <div className="mb-4 rounded-xl bg-slate-50 p-3 flex items-center justify-between text-xs">
                <span>
                  Selected: <strong>{selectedService.name}</strong> ({selectedService.durationMinutes}m)
                </span>
                <strong className="text-slate-900">{formatINR(selectedService.priceMinor)}</strong>
              </div>

              <h2 className="text-base font-bold text-slate-900 mb-3">
                Choose Staff Member (Optional)
              </h2>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    setSelectedStaffId('any');
                    setSelectedTime('');
                    setStep(3);
                  }}
                  className="rounded-xl border-2 border-teal-600 bg-teal-50/50 p-4 text-left hover:bg-teal-50 transition"
                >
                  <div className="font-bold text-sm text-teal-900">Any Available Staff</div>
                  <p className="text-xs text-teal-700 mt-0.5">
                    Shows maximum available time slots across eligible stylists
                  </p>
                </button>

                {eligibleStaffForService.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => {
                      setSelectedStaffId(st.id);
                      setSelectedTime('');
                      setStep(3);
                    }}
                    className="rounded-xl border border-slate-200 p-4 text-left hover:border-teal-600 hover:bg-slate-50 transition flex items-center gap-3"
                  >
                    <div
                      className="h-10 w-10 rounded-full text-white flex items-center justify-center font-bold text-sm shrink-0"
                      style={{ backgroundColor: st.avatarColor }}
                    >
                      {st.displayName
                        .split(' ')
                        .map((x) => x[0])
                        .join('')
                        .slice(0, 2)}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900">{st.displayName}</div>
                      <div className="text-xs text-slate-500">{st.roleTitle}</div>
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep(1)}
                className="mt-5 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                ← Change Service
              </button>
            </div>
          )}

          {/* STEP 3: Date & Time */}
          {step === 3 && selectedService && (
            <div>
              <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-teal-700" />
                Select Date & Time
              </h2>

              <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
                {dateChoices.map((d, i) => (
                  <button
                    key={d}
                    onClick={() => {
                      setSelectedDate(d);
                      setSelectedTime('');
                    }}
                    className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      selectedDate === d
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : formatDateFriendly(d).split(',')[0]}{' '}
                    <span className="block text-[10px] opacity-80">{d.slice(5)}</span>
                  </button>
                ))}
              </div>

              {availableSlots.length === 0 ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                  No open slots available on {formatDateFriendly(selectedDate)} for the selected
                  staff. Try another date or switch to “Any Available Staff”.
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
                      className={`rounded-xl border py-2.5 px-2 text-xs font-semibold transition ${
                        selectedTime === slot.startTime
                          ? 'border-teal-700 bg-teal-700 text-white'
                          : 'border-slate-200 text-slate-800 hover:border-teal-600 hover:bg-teal-50'
                      }`}
                    >
                      {formatTime12h(slot.startTime)}
                    </button>
                  ))}
                </div>
              )}

              <button
                onClick={() => setStep(2)}
                className="mt-5 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                ← Change Staff
              </button>
            </div>
          )}

          {/* STEP 4: Customer Details */}
          {step === 4 && selectedService && (
            <form onSubmit={handleConfirmBooking} className="space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <User className="h-4 w-4 text-teal-700" />
                Your Contact Details
              </h2>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>{selectedService.name}</span>
                  <span>{formatINR(selectedService.priceMinor)}</span>
                </div>
                <div className="text-slate-600">
                  {formatDateFriendly(selectedDate)} at{' '}
                  <strong>{formatTime12h(selectedTime)}</strong> ({selectedService.durationMinutes}{' '}
                  mins) ·{' '}
                  {selectedStaffId === 'any'
                    ? 'Any available staff'
                    : assignedStaffName(selectedStaffId)}
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Arjun Menon"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number (+91) *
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

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Special Request (Optional)
                </label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any preference for stylist"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                <span>
                  I agree to receive transactional booking updates for this appointment.
                </span>
              </label>

              <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 text-[11px] text-amber-900">
                <strong>Policy:</strong> {tenant.policy.cancellationPolicyText}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  ← Change Time
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800 transition"
                >
                  Confirm Appointment
                </button>
              </div>
            </form>
          )}

          {/* STEP 5: Confirmation */}
          {step === 5 && confirmedBooking && (
            <div className="text-center py-4 space-y-4">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Booking Confirmed
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
                  Ref: {confirmedBooking.bookingReference}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  This booking is now live inside the salon’s Dashboard & Calendar!
                </p>
              </div>

              <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Salon</span>
                  <span className="font-semibold text-slate-900">{tenant.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Service</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedBooking.services[0].serviceNameSnapshot}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Staff Assigned</span>
                  <span className="font-semibold text-slate-900">
                    {assignedStaffName(confirmedBooking.primaryStaffId)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date & Time</span>
                  <span className="font-semibold text-slate-900">
                    {formatDateFriendly(confirmedBooking.date)} ·{' '}
                    {formatTime12h(confirmedBooking.startTime)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200">
                  <span className="text-slate-500">Amount Payable at Shop</span>
                  <span className="font-extrabold text-slate-900">
                    {formatINR(confirmedBooking.services[0].priceMinorSnapshot)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    switchTenant(tenant.id);
                    navigate('/dashboard/calendar');
                  }}
                  className="rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-800"
                >
                  See It in Owner Calendar
                </button>
                <button
                  onClick={resetFlow}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Book Another Slot
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
