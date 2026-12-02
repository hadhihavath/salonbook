import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedState } from '../data/seedData';
import {
  computeAvailableSlots,
  isStaffAvailableForInterval,
  minutesToTime,
  timeToMinutes,
} from '../engine/availability';
import { hasPermission } from '../engine/rbac';
import {
  Booking,
  BookingSource,
  BookingStatus,
  Branch,
  BusinessHours,
  Customer,
  DemoState,
  PaymentMethod,
  PermissionCode,
  RoleName,
  Service,
  StaffLeave,
  StaffProfile,
  StaffSchedule,
  Tenant,
  TenantStatus,
  WalkInQueueEntry,
} from '../types/domain';
import { getLocalDateStr, normalizeIndianPhone, uid } from '../utils/format';

const STORAGE_KEY = 'chairly_salon_demo_state_v1';

interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

interface DemoStoreContextValue {
  state: DemoState;
  activeTenant: Tenant;
  tenantBranches: Branch[];
  tenantServices: Service[];
  tenantCategories: DemoState['categories'];
  tenantStaff: StaffProfile[];
  tenantCustomers: Customer[];
  tenantBookings: Booking[];
  tenantQueue: WalkInQueueEntry[];
  tenantPayments: DemoState['payments'];
  activeSubscription: DemoState['subscriptions'][number] | undefined;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (message: string, tone?: ToastItem['tone']) => void;
  can: (perm: PermissionCode) => boolean;

  // Demo Presenter Controls
  switchTenant: (tenantId: string) => void;
  switchRole: (role: RoleName) => void;
  switchStaffActor: (staffId: string) => void;
  resetDemoData: () => void;
  simulateIncomingOnlineBooking: () => void;
  simulateWalkInArrival: () => void;

  // Domain Operations
  createBooking: (input: {
    tenantId: string;
    branchId: string;
    serviceId: string;
    staffId: string | 'any';
    date: string;
    startTime: string;
    customerName: string;
    customerPhone: string;
    notes?: string;
    source: BookingSource;
  }) => ActionResult<Booking>;

  updateBookingStatus: (
    bookingId: string,
    toStatus: BookingStatus,
    reason?: string,
  ) => ActionResult;

  rescheduleBooking: (input: {
    bookingId: string;
    date: string;
    startTime: string;
    staffId?: string;
  }) => ActionResult;

  addWalkIn: (input: {
    branchId: string;
    serviceId: string;
    preferredStaffId: string | null;
    customerName: string;
    customerPhone: string;
    notes?: string;
    startNow?: boolean;
  }) => ActionResult<WalkInQueueEntry>;

  callWalkIn: (entryId: string, staffId?: string) => ActionResult;
  startWalkInService: (entryId: string, staffId: string) => ActionResult;
  completeWalkIn: (entryId: string) => ActionResult;
  cancelWalkIn: (entryId: string, status?: 'cancelled' | 'no_show') => ActionResult;
  reorderWalkIn: (entryId: string, direction: 'up' | 'down') => void;

  recordPayment: (input: {
    bookingId: string;
    amountMinor: number;
    method: PaymentMethod;
    reference?: string;
    notes?: string;
  }) => ActionResult;

  upsertService: (service: Omit<Service, 'id'> & { id?: string }) => void;
  toggleServiceArchive: (serviceId: string) => void;
  upsertStaff: (staff: Omit<StaffProfile, 'id'> & { id?: string }) => void;
  toggleStaffActive: (staffId: string) => void;
  updateStaffSchedule: (schedule: StaffSchedule) => void;
  addStaffLeave: (leave: Omit<StaffLeave, 'id'>) => void;
  upsertCustomer: (cust: {
    id?: string;
    fullName: string;
    phone: string;
    email?: string;
    notes?: string;
  }) => ActionResult<Customer>;

  updateTenantSettings: (updates: Partial<Tenant>) => void;
  updateBranchHours: (hours: BusinessHours) => void;
  upsertBranch: (branch: Omit<Branch, 'id'> & { id?: string }) => void;
  createOnboardingTenant: (input: {
    name: string;
    businessType: Tenant['businessType'];
    city: string;
    phone: string;
    serviceName: string;
    servicePriceRupees: number;
    serviceDuration: number;
    staffName: string;
  }) => Tenant;

  // Super Admin actions
  adminUpdateTenantStatus: (tenantId: string, status: TenantStatus) => void;
  adminExtendTrial: (tenantId: string, extraDays: number) => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

function loadInitialState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed && Array.isArray(parsed.tenants) && parsed.tenants.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return createSeedState();
}

export const DemoStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<DemoState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const pushToast = (message: string, tone: ToastItem['tone'] = 'info') => {
    const id = uid('toast');
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const activeTenant = useMemo(
    () => state.tenants.find((t) => t.id === state.activeTenantId) ?? state.tenants[0],
    [state.tenants, state.activeTenantId],
  );

  const actorLabel = useMemo(() => {
    if (state.activeRole === 'staff') {
      const st = state.staff.find((s) => s.id === state.activeStaffActorId);
      return st ? st.displayName : 'Staff';
    }
    if (state.activeRole === 'owner') return 'Owner';
    if (state.activeRole === 'manager') return 'Manager';
    if (state.activeRole === 'receptionist') return 'Reception';
    return 'Super Admin';
  }, [state.activeRole, state.activeStaffActorId, state.staff]);

  const can = (perm: PermissionCode) => hasPermission(state.activeRole, perm);

  const tenantBranches = useMemo(
    () => state.branches.filter((b) => b.tenantId === activeTenant.id),
    [state.branches, activeTenant.id],
  );
  const tenantServices = useMemo(
    () => state.services.filter((s) => s.tenantId === activeTenant.id),
    [state.services, activeTenant.id],
  );
  const tenantCategories = useMemo(
    () => state.categories.filter((c) => c.tenantId === activeTenant.id),
    [state.categories, activeTenant.id],
  );
  const tenantStaff = useMemo(
    () => state.staff.filter((s) => s.tenantId === activeTenant.id),
    [state.staff, activeTenant.id],
  );
  const tenantCustomers = useMemo(
    () => state.customers.filter((c) => c.tenantId === activeTenant.id),
    [state.customers, activeTenant.id],
  );
  const tenantBookings = useMemo(
    () => state.bookings.filter((b) => b.tenantId === activeTenant.id),
    [state.bookings, activeTenant.id],
  );
  const tenantQueue = useMemo(
    () =>
      state.walkInQueue
        .filter((q) => q.tenantId === activeTenant.id)
        .sort((a, b) => a.queueNumber - b.queueNumber),
    [state.walkInQueue, activeTenant.id],
  );
  const tenantPayments = useMemo(
    () => state.payments.filter((p) => p.tenantId === activeTenant.id),
    [state.payments, activeTenant.id],
  );
  const activeSubscription = useMemo(
    () => state.subscriptions.find((s) => s.tenantId === activeTenant.id),
    [state.subscriptions, activeTenant.id],
  );

  const switchTenant = (tenantId: string) => {
    setState((prev) => {
      const firstStaff = prev.staff.find((s) => s.tenantId === tenantId);
      return {
        ...prev,
        activeTenantId: tenantId,
        activeStaffActorId: firstStaff?.id ?? prev.activeStaffActorId,
      };
    });
    const t = state.tenants.find((x) => x.id === tenantId);
    if (t) pushToast(`Switched demo business to ${t.name}`, 'info');
  };

  const switchRole = (role: RoleName) => {
    setState((prev) => ({ ...prev, activeRole: role }));
    pushToast(`Viewing app as ${role.replace('_', ' ').toUpperCase()}`, 'info');
  };

  const switchStaffActor = (staffId: string) => {
    setState((prev) => ({ ...prev, activeStaffActorId: staffId }));
  };

  const resetDemoData = () => {
    const fresh = createSeedState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    pushToast('Demo data reset to clean initial Kerala sample state.', 'success');
  };

  const createBooking: DemoStoreContextValue['createBooking'] = (input) => {
    const tenant = state.tenants.find((t) => t.id === input.tenantId);
    const service = state.services.find(
      (s) => s.id === input.serviceId && s.tenantId === input.tenantId && s.isActive,
    );
    if (!tenant || !service) {
      return { ok: false, error: 'Selected service is unavailable.' };
    }

    const normalizedPhone = normalizeIndianPhone(input.customerPhone);
    const startMin = timeToMinutes(input.startTime);
    const endTime = minutesToTime(startMin + service.durationMinutes);

    // Resolve staff (either specific or any available)
    let resolvedStaffId: string | null = null;
    if (input.staffId === 'any') {
      const slots = computeAvailableSlots({
        branchId: input.branchId,
        service,
        dateStr: input.date,
        preferredStaffId: 'any',
        slotIntervalMinutes: tenant.policy.slotIntervalMinutes,
        allStaff: state.staff.filter((s) => s.tenantId === input.tenantId),
        businessHours: state.businessHours,
        closures: state.closures,
        staffSchedules: state.staffSchedules,
        staffBreaks: state.staffBreaks,
        staffLeaves: state.staffLeaves,
        bookings: state.bookings,
      });
      const match = slots.find((sl) => sl.startTime === input.startTime);
      if (!match || match.availableStaffIds.length === 0) {
        return {
          ok: false,
          error: 'This slot was just taken or no eligible staff is free. Please pick another time.',
        };
      }
      resolvedStaffId = match.availableStaffIds[0];
    } else {
      const check = isStaffAvailableForInterval({
        staffId: input.staffId,
        branchId: input.branchId,
        dateStr: input.date,
        startMin,
        durationMinutes: service.durationMinutes,
        bufferMinutes: service.bufferMinutes,
        businessHours: state.businessHours,
        closures: state.closures,
        staffSchedules: state.staffSchedules,
        staffBreaks: state.staffBreaks,
        staffLeaves: state.staffLeaves,
        bookings: state.bookings,
      });
      if (!check.available) {
        return { ok: false, error: check.reason || 'Time slot conflict detected.' };
      }
      resolvedStaffId = input.staffId;
    }

    // Deduplicate or create customer within tenant
    let existingCustomer = state.customers.find(
      (c) => c.tenantId === input.tenantId && c.phone === normalizedPhone,
    );
    const newCustomers = [...state.customers];
    if (!existingCustomer && normalizedPhone) {
      existingCustomer = {
        id: uid('cust'),
        tenantId: input.tenantId,
        fullName: input.customerName.trim(),
        phone: normalizedPhone,
        createdAt: new Date().toISOString(),
      };
      newCustomers.unshift(existingCustomer);
    }

    const refNum = `CHR-${Math.floor(1050 + Math.random() * 8900)}`;
    const nowIso = new Date().toISOString();
    const initialStatus: BookingStatus = input.source === 'walk_in' ? 'checked_in' : 'confirmed';

    const newBooking: Booking = {
      id: uid('bk'),
      tenantId: input.tenantId,
      branchId: input.branchId,
      customerId: existingCustomer?.id ?? null,
      primaryStaffId: resolvedStaffId,
      bookingReference: refNum,
      source: input.source,
      status: initialStatus,
      date: input.date,
      startTime: input.startTime,
      endTime,
      customerNameSnapshot: input.customerName.trim(),
      customerPhoneSnapshot: normalizedPhone || input.customerPhone,
      notes: input.notes,
      services: [
        {
          id: uid('bks'),
          serviceId: service.id,
          serviceNameSnapshot: service.name,
          durationMinutesSnapshot: service.durationMinutes,
          bufferMinutesSnapshot: service.bufferMinutes,
          priceMinorSnapshot: service.priceMinor,
          assignedStaffId: resolvedStaffId,
        },
      ],
      history: [
        {
          id: uid('hist'),
          fromStatus: null,
          toStatus: initialStatus,
          changedBy: input.source === 'online' ? 'Online Booking' : actorLabel,
          changedAt: nowIso,
        },
      ],
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      customers: newCustomers,
      bookings: [newBooking, ...prev.bookings],
      notifications: [
        {
          id: uid('notif'),
          tenantId: input.tenantId,
          bookingId: newBooking.id,
          channel: 'in_app',
          recipient: newBooking.customerPhoneSnapshot,
          event: `BOOKING_CREATED (${refNum})`,
          status: 'sent',
          createdAt: nowIso,
        },
        ...prev.notifications,
      ],
      auditLogs: [
        {
          id: uid('aud'),
          tenantId: input.tenantId,
          actorName: input.source === 'online' ? input.customerName : actorLabel,
          actorRole: prev.activeRole,
          action: 'BOOKING_CREATED',
          entityType: 'booking',
          entityId: newBooking.id,
          summary: `Created ${input.source} booking ${refNum} for ${service.name} at ${input.startTime}`,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));

    return { ok: true, data: newBooking };
  };

  const updateBookingStatus: DemoStoreContextValue['updateBookingStatus'] = (
    bookingId,
    toStatus,
    reason,
  ) => {
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return { ok: false, error: 'Booking not found' };
    if (target.status === toStatus) return { ok: true };

    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: toStatus,
              cancellationReason: toStatus === 'cancelled' ? reason || b.cancellationReason : b.cancellationReason,
              history: [
                ...b.history,
                {
                  id: uid('hist'),
                  fromStatus: b.status,
                  toStatus,
                  changedBy: actorLabel,
                  reason,
                  changedAt: nowIso,
                },
              ],
            }
          : b,
      ),
      auditLogs: [
        {
          id: uid('aud'),
          tenantId: target.tenantId,
          actorName: actorLabel,
          actorRole: prev.activeRole,
          action: 'BOOKING_STATUS_CHANGED',
          entityType: 'booking',
          entityId: target.id,
          summary: `${target.bookingReference} moved ${target.status} → ${toStatus}${reason ? ` (${reason})` : ''}`,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast(`Booking ${target.bookingReference} marked ${toStatus.replace('_', ' ')}`, 'success');
    return { ok: true };
  };

  const rescheduleBooking: DemoStoreContextValue['rescheduleBooking'] = ({
    bookingId,
    date,
    startTime,
    staffId,
  }) => {
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return { ok: false, error: 'Booking not found.' };

    const resolvedStaff = staffId ?? target.primaryStaffId;
    if (!resolvedStaff) return { ok: false, error: 'Please select a staff member.' };

    const duration = target.services.reduce((acc, s) => acc + s.durationMinutesSnapshot, 0);
    const buffer = target.services.reduce((acc, s) => acc + s.bufferMinutesSnapshot, 0);
    const startMin = timeToMinutes(startTime);

    const check = isStaffAvailableForInterval({
      staffId: resolvedStaff,
      branchId: target.branchId,
      dateStr: date,
      startMin,
      durationMinutes: duration,
      bufferMinutes: buffer,
      businessHours: state.businessHours,
      closures: state.closures,
      staffSchedules: state.staffSchedules,
      staffBreaks: state.staffBreaks,
      staffLeaves: state.staffLeaves,
      bookings: state.bookings,
      ignoreBookingId: target.id,
    });

    if (!check.available) {
      return { ok: false, error: check.reason || 'Conflict on new slot.' };
    }

    const newEnd = minutesToTime(startMin + duration);
    const nowIso = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              date,
              startTime,
              endTime: newEnd,
              primaryStaffId: resolvedStaff,
              history: [
                ...b.history,
                {
                  id: uid('hist'),
                  fromStatus: b.status,
                  toStatus: b.status,
                  changedBy: actorLabel,
                  reason: `Rescheduled to ${date} ${startTime}`,
                  changedAt: nowIso,
                },
              ],
            }
          : b,
      ),
      auditLogs: [
        {
          id: uid('aud'),
          tenantId: target.tenantId,
          actorName: actorLabel,
          actorRole: prev.activeRole,
          action: 'BOOKING_RESCHEDULED',
          entityType: 'booking',
          entityId: target.id,
          summary: `Rescheduled ${target.bookingReference} to ${date} at ${startTime}`,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));

    pushToast(`Rescheduled ${target.bookingReference} to ${startTime}`, 'success');
    return { ok: true };
  };

  const addWalkIn: DemoStoreContextValue['addWalkIn'] = (input) => {
    const service = state.services.find((s) => s.id === input.serviceId);
    if (!service) return { ok: false, error: 'Service not found' };

    const today = getLocalDateStr();
    const existingForBranch = state.walkInQueue.filter(
      (q) => q.branchId === input.branchId && q.queueDate === today,
    );
    const nextNum = existingForBranch.reduce((max, q) => Math.max(max, q.queueNumber), 0) + 1;

    const normalizedPhone = input.customerPhone ? normalizeIndianPhone(input.customerPhone) : '';
    let existingCustomer = normalizedPhone
      ? state.customers.find(
          (c) => c.tenantId === service.tenantId && c.phone === normalizedPhone,
        )
      : undefined;

    const newCustomers = [...state.customers];
    if (!existingCustomer && normalizedPhone) {
      existingCustomer = {
        id: uid('cust'),
        tenantId: service.tenantId,
        fullName: input.customerName.trim(),
        phone: normalizedPhone,
        createdAt: new Date().toISOString(),
      };
      newCustomers.unshift(existingCustomer);
    }

    const nowIso = new Date().toISOString();
    const entry: WalkInQueueEntry = {
      id: uid('wq'),
      tenantId: service.tenantId,
      branchId: input.branchId,
      bookingId: null,
      customerId: existingCustomer?.id ?? null,
      customerName: input.customerName.trim() || `Walk-in Guest #${nextNum}`,
      customerPhone: normalizedPhone || 'Guest',
      serviceId: service.id,
      serviceName: service.name,
      durationMinutes: service.durationMinutes,
      priceMinor: service.priceMinor,
      queueDate: today,
      queueNumber: nextNum,
      status: 'waiting',
      preferredStaffId: input.preferredStaffId,
      assignedStaffId: input.preferredStaffId,
      joinedAt: nowIso,
      notes: input.notes,
    };

    setState((prev) => ({
      ...prev,
      customers: newCustomers,
      walkInQueue: [...prev.walkInQueue, entry],
      auditLogs: [
        {
          id: uid('aud'),
          tenantId: service.tenantId,
          actorName: actorLabel,
          actorRole: prev.activeRole,
          action: 'WALKIN_ADDED',
          entityType: 'walk_in_queue',
          entityId: entry.id,
          summary: `Added Queue #${nextNum} (${entry.customerName}) for ${service.name}`,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));

    pushToast(`Added ${entry.customerName} to Walk-in Queue (#${nextNum})`, 'success');
    return { ok: true, data: entry };
  };

  const callWalkIn: DemoStoreContextValue['callWalkIn'] = (entryId, staffId) => {
    const entry = state.walkInQueue.find((q) => q.id === entryId);
    if (!entry) return { ok: false, error: 'Queue entry not found' };
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      walkInQueue: prev.walkInQueue.map((q) =>
        q.id === entryId
          ? {
              ...q,
              status: 'called',
              assignedStaffId: staffId ?? q.assignedStaffId ?? q.preferredStaffId,
              calledAt: nowIso,
            }
          : q,
      ),
      auditLogs: [
        {
          id: uid('aud'),
          tenantId: entry.tenantId,
          actorName: actorLabel,
          actorRole: prev.activeRole,
          action: 'WALKIN_CALLED',
          entityType: 'walk_in_queue',
          entityId: entry.id,
          summary: `Called Queue #${entry.queueNumber} (${entry.customerName})`,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast(`Called Queue #${entry.queueNumber} — ${entry.customerName}`, 'info');
    return { ok: true };
  };

  const startWalkInService: DemoStoreContextValue['startWalkInService'] = (entryId, staffId) => {
    const entry = state.walkInQueue.find((q) => q.id === entryId);
    const service = entry ? state.services.find((s) => s.id === entry.serviceId) : undefined;
    if (!entry || !service) return { ok: false, error: 'Walk-in or service not found' };

    const now = new Date();
    const startHH = String(now.getHours()).padStart(2, '0');
    const startMM = String(Math.floor(now.getMinutes() / 5) * 5).padStart(2, '0');
    const startTime = `${startHH}:${startMM}`;
    const startMin = timeToMinutes(startTime);
    const endTime = minutesToTime(startMin + service.durationMinutes);
    const nowIso = now.toISOString();

    // Check if staff already has an active overlapping booking right now
    const overlap = state.bookings.find((bk) => {
      if (bk.branchId !== entry.branchId || bk.date !== entry.queueDate) return false;
      if (bk.primaryStaffId !== staffId) return false;
      if (bk.status === 'cancelled' || bk.status === 'no_show' || bk.status === 'completed') {
        return false;
      }
      const bStart = timeToMinutes(bk.startTime);
      const bEnd = timeToMinutes(bk.endTime);
      return startMin < bEnd && bStart < startMin + service.durationMinutes;
    });

    if (overlap) {
      return {
        ok: false,
        error: `Staff is currently busy with ${overlap.bookingReference} (${overlap.startTime}–${overlap.endTime}). Pick another staff member.`,
      };
    }

    const bkRef = `WLK-${entry.queueNumber}${Math.floor(10 + Math.random() * 89)}`;
    const newBooking: Booking = {
      id: uid('bk'),
      tenantId: entry.tenantId,
      branchId: entry.branchId,
      customerId: entry.customerId,
      primaryStaffId: staffId,
      bookingReference: bkRef,
      source: 'walk_in',
      status: 'in_service',
      date: entry.queueDate,
      startTime,
      endTime,
      customerNameSnapshot: entry.customerName,
      customerPhoneSnapshot: entry.customerPhone,
      services: [
        {
          id: uid('bks'),
          serviceId: service.id,
          serviceNameSnapshot: service.name,
          durationMinutesSnapshot: service.durationMinutes,
          bufferMinutesSnapshot: service.bufferMinutes,
          priceMinorSnapshot: service.priceMinor,
          assignedStaffId: staffId,
        },
      ],
      history: [
        {
          id: uid('hist'),
          fromStatus: null,
          toStatus: 'in_service',
          changedBy: actorLabel,
          reason: `Started from Walk-in Queue #${entry.queueNumber}`,
          changedAt: nowIso,
        },
      ],
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      bookings: [newBooking, ...prev.bookings],
      walkInQueue: prev.walkInQueue.map((q) =>
        q.id === entryId
          ? {
              ...q,
              status: 'in_service',
              assignedStaffId: staffId,
              bookingId: newBooking.id,
              startedAt: nowIso,
            }
          : q,
      ),
      auditLogs: [
        {
          id: uid('aud'),
          tenantId: entry.tenantId,
          actorName: actorLabel,
          actorRole: prev.activeRole,
          action: 'WALKIN_STARTED',
          entityType: 'walk_in_queue',
          entityId: entry.id,
          summary: `Started service for Queue #${entry.queueNumber} → created booking ${bkRef}`,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast(`Service started for ${entry.customerName} (${bkRef})`, 'success');
    return { ok: true };
  };

  const completeWalkIn: DemoStoreContextValue['completeWalkIn'] = (entryId) => {
    const entry = state.walkInQueue.find((q) => q.id === entryId);
    if (!entry) return { ok: false, error: 'Entry not found' };
    const nowIso = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      walkInQueue: prev.walkInQueue.map((q) =>
        q.id === entryId ? { ...q, status: 'completed', completedAt: nowIso } : q,
      ),
      bookings: entry.bookingId
        ? prev.bookings.map((b) =>
            b.id === entry.bookingId
              ? {
                  ...b,
                  status: 'completed',
                  history: [
                    ...b.history,
                    {
                      id: uid('hist'),
                      fromStatus: b.status,
                      toStatus: 'completed',
                      changedBy: actorLabel,
                      changedAt: nowIso,
                    },
                  ],
                }
              : b,
          )
        : prev.bookings,
    }));
    pushToast(`Completed Queue #${entry.queueNumber} — ready for payment`, 'success');
    return { ok: true };
  };

  const cancelWalkIn: DemoStoreContextValue['cancelWalkIn'] = (
    entryId,
    status = 'cancelled',
  ) => {
    const entry = state.walkInQueue.find((q) => q.id === entryId);
    if (!entry) return { ok: false, error: 'Not found' };
    setState((prev) => ({
      ...prev,
      walkInQueue: prev.walkInQueue.map((q) =>
        q.id === entryId ? { ...q, status } : q,
      ),
    }));
    pushToast(`Queue #${entry.queueNumber} marked ${status.replace('_', ' ')}`, 'warning');
    return { ok: true };
  };

  const reorderWalkIn: DemoStoreContextValue['reorderWalkIn'] = (entryId, direction) => {
    const waiting = state.walkInQueue
      .filter((q) => q.tenantId === activeTenant.id && q.status === 'waiting')
      .sort((a, b) => a.queueNumber - b.queueNumber);
    const idx = waiting.findIndex((w) => w.id === entryId);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= waiting.length) return;

    const a = waiting[idx];
    const b = waiting[swapIdx];
    const nowIso = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      walkInQueue: prev.walkInQueue.map((q) => {
        if (q.id === a.id) return { ...q, queueNumber: b.queueNumber };
        if (q.id === b.id) return { ...q, queueNumber: a.queueNumber };
        return q;
      }),
      auditLogs: [
        {
          id: uid('aud'),
          tenantId: activeTenant.id,
          actorName: actorLabel,
          actorRole: prev.activeRole,
          action: 'WALKIN_REORDERED',
          entityType: 'walk_in_queue',
          entityId: a.id,
          summary: `Reordered ${a.customerName} (#${a.queueNumber} ↔ #${b.queueNumber})`,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const recordPayment: DemoStoreContextValue['recordPayment'] = ({
    bookingId,
    amountMinor,
    method,
    reference,
    notes,
  }) => {
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false, error: 'Booking not found.' };
    if (amountMinor <= 0) return { ok: false, error: 'Payment amount must be greater than ₹0.' };

    const nowIso = new Date().toISOString();
    const newPayment = {
      id: uid('pay'),
      tenantId: booking.tenantId,
      branchId: booking.branchId,
      bookingId: booking.id,
      amountMinor,
      method,
      status: 'recorded' as const,
      reference: reference?.trim() || undefined,
      notes: notes?.trim() || undefined,
      receivedAt: nowIso,
      recordedBy: actorLabel,
    };

    setState((prev) => ({
      ...prev,
      payments: [newPayment, ...prev.payments],
      auditLogs: [
        {
          id: uid('aud'),
          tenantId: booking.tenantId,
          actorName: actorLabel,
          actorRole: prev.activeRole,
          action: 'PAYMENT_RECORDED',
          entityType: 'payment',
          entityId: newPayment.id,
          summary: `Recorded ₹${(amountMinor / 100).toFixed(0)} (${method.toUpperCase()}) for ${booking.bookingReference}`,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));

    pushToast(`Payment recorded for ${booking.bookingReference}`, 'success');
    return { ok: true };
  };

  const upsertService: DemoStoreContextValue['upsertService'] = (svc) => {
    setState((prev) => {
      if (svc.id) {
        return {
          ...prev,
          services: prev.services.map((s) => (s.id === svc.id ? { ...s, ...svc } : s)),
        };
      }
      return {
        ...prev,
        services: [...prev.services, { ...svc, id: uid('srv') }],
      };
    });
    pushToast(svc.id ? 'Service updated' : 'New service added to catalogue', 'success');
  };

  const toggleServiceArchive = (serviceId: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === serviceId ? { ...s, isActive: !s.isActive } : s,
      ),
    }));
    pushToast('Service availability updated', 'info');
  };

  const upsertStaff: DemoStoreContextValue['upsertStaff'] = (staffData) => {
    const newId = staffData.id ?? uid('st');
    setState((prev) => {
      if (staffData.id) {
        return {
          ...prev,
          staff: prev.staff.map((s) => (s.id === staffData.id ? { ...s, ...staffData } : s)),
        };
      }
      const created: StaffProfile = { ...staffData, id: newId };
      // Create default weekday schedules for the new staff member on their primary branch
      const primaryBranch = created.branchIds[0] || tenantBranches[0]?.id;
      const defaultSchedules: StaffSchedule[] = primaryBranch
        ? [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
            id: uid('ss'),
            staffId: newId,
            branchId: primaryBranch,
            weekday,
            startsAt: '09:30',
            endsAt: '20:30',
            isActive: weekday !== 2,
          }))
        : [];
      return {
        ...prev,
        staff: [...prev.staff, created],
        staffSchedules: [...prev.staffSchedules, ...defaultSchedules],
      };
    });
    pushToast(staffData.id ? 'Staff profile updated' : 'New staff member added', 'success');
  };

  const toggleStaffActive = (staffId: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) =>
        s.id === staffId ? { ...s, isActive: !s.isActive } : s,
      ),
    }));
  };

  const updateStaffSchedule = (schedule: StaffSchedule) => {
    setState((prev) => {
      const exists = prev.staffSchedules.some((s) => s.id === schedule.id);
      return {
        ...prev,
        staffSchedules: exists
          ? prev.staffSchedules.map((s) => (s.id === schedule.id ? schedule : s))
          : [...prev.staffSchedules, schedule],
      };
    });
    pushToast('Staff shift schedule saved', 'success');
  };

  const addStaffLeave = (leave: Omit<StaffLeave, 'id'>) => {
    setState((prev) => ({
      ...prev,
      staffLeaves: [{ ...leave, id: uid('lv') }, ...prev.staffLeaves],
    }));
    pushToast('Staff leave saved & applied to availability engine', 'success');
  };

  const upsertCustomer: DemoStoreContextValue['upsertCustomer'] = (input) => {
    const phone = normalizeIndianPhone(input.phone);
    if (!phone) return { ok: false, error: 'Valid phone number is required' };

    const duplicate = state.customers.find(
      (c) =>
        c.tenantId === activeTenant.id &&
        c.phone === phone &&
        c.id !== input.id,
    );
    if (duplicate) {
      return {
        ok: false,
        error: `Customer with ${phone} already exists (${duplicate.fullName}).`,
      };
    }

    let resultCustomer: Customer;
    if (input.id) {
      const existing = state.customers.find((c) => c.id === input.id)!;
      resultCustomer = { ...existing, ...input, phone };
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => (c.id === input.id ? resultCustomer : c)),
      }));
    } else {
      resultCustomer = {
        id: uid('cust'),
        tenantId: activeTenant.id,
        fullName: input.fullName.trim(),
        phone,
        email: input.email,
        notes: input.notes,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        customers: [resultCustomer, ...prev.customers],
      }));
    }
    pushToast(input.id ? 'Customer updated' : 'Customer added', 'success');
    return { ok: true, data: resultCustomer };
  };

  const updateTenantSettings = (updates: Partial<Tenant>) => {
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) =>
        t.id === activeTenant.id ? { ...t, ...updates } : t,
      ),
    }));
    pushToast('Business settings saved', 'success');
  };

  const updateBranchHours = (hours: BusinessHours) => {
    setState((prev) => ({
      ...prev,
      businessHours: prev.businessHours.map((b) => (b.id === hours.id ? hours : b)),
    }));
    pushToast('Opening hours updated', 'success');
  };

  const upsertBranch: DemoStoreContextValue['upsertBranch'] = (branch) => {
    setState((prev) => {
      if (branch.id) {
        return {
          ...prev,
          branches: prev.branches.map((b) => (b.id === branch.id ? { ...b, ...branch } : b)),
        };
      }
      const newBranchId = uid('br');
      const newHours: BusinessHours[] = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
        id: uid('bh'),
        branchId: newBranchId,
        weekday,
        opensAt: '09:30',
        closesAt: '21:00',
        isClosed: false,
      }));
      return {
        ...prev,
        branches: [...prev.branches, { ...branch, id: newBranchId }],
        businessHours: [...prev.businessHours, ...newHours],
      };
    });
    pushToast(branch.id ? 'Branch updated' : 'New branch created', 'success');
  };

  const createOnboardingTenant: DemoStoreContextValue['createOnboardingTenant'] = (input) => {
    const newTenantId = uid('ten');
    const newBranchId = uid('br');
    const newCatId = uid('cat');
    const newStaffId = uid('st');
    const newServiceId = uid('srv');
    const slug =
      input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Math.floor(10 + Math.random() * 89);
    const today = getLocalDateStr();
    const nowIso = new Date().toISOString();

    const newTenant: Tenant = {
      id: newTenantId,
      name: input.name,
      slug,
      businessType: input.businessType,
      email: `owner@${slug}.in`,
      phone: normalizeIndianPhone(input.phone),
      tagline: `Quality grooming & beauty services in ${input.city}`,
      description: `Book appointments online with ${input.name} in ${input.city}.`,
      accentColor: input.businessType === 'salon' ? '#9f1239' : '#0f766e',
      timezone: 'Asia/Kolkata',
      status: 'trial',
      policy: {
        slotIntervalMinutes: 15,
        minNoticeMinutes: 30,
        cancellationCutoffHours: 2,
        bookingHorizonDays: 14,
        allowGuestWalkIn: true,
        cancellationPolicyText: 'Free cancellation up to 2 hours before appointment.',
      },
      createdAt: nowIso,
    };

    const newBranch: Branch = {
      id: newBranchId,
      tenantId: newTenantId,
      name: `${input.city} Main Branch`,
      slug: 'main',
      phone: normalizeIndianPhone(input.phone),
      addressLine1: `Main Road, ${input.city}`,
      city: input.city,
      district: input.city,
      state: 'Kerala',
      postalCode: '682001',
      isOnlineBookingEnabled: true,
      isActive: true,
    };

    const hours: BusinessHours[] = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
      id: uid('bh'),
      branchId: newBranchId,
      weekday,
      opensAt: '09:30',
      closesAt: '21:00',
      isClosed: false,
    }));

    const schedules: StaffSchedule[] = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
      id: uid('ss'),
      staffId: newStaffId,
      branchId: newBranchId,
      weekday,
      startsAt: '09:30',
      endsAt: '21:00',
      isActive: true,
    }));

    setState((prev) => ({
      ...prev,
      activeTenantId: newTenantId,
      activeRole: 'owner',
      tenants: [newTenant, ...prev.tenants],
      branches: [newBranch, ...prev.branches],
      businessHours: [...prev.businessHours, ...hours],
      categories: [
        { id: newCatId, tenantId: newTenantId, name: 'Popular Services', sortOrder: 1, isActive: true },
        ...prev.categories,
      ],
      staff: [
        {
          id: newStaffId,
          tenantId: newTenantId,
          displayName: input.staffName,
          roleTitle: input.businessType === 'salon' ? 'Lead Stylist' : 'Master Barber',
          phone: normalizeIndianPhone(input.phone),
          avatarColor: '#0f766e',
          branchIds: [newBranchId],
          isBookable: true,
          isActive: true,
        },
        ...prev.staff,
      ],
      staffSchedules: [...prev.staffSchedules, ...schedules],
      services: [
        {
          id: newServiceId,
          tenantId: newTenantId,
          categoryId: newCatId,
          name: input.serviceName,
          description: 'Configured during onboarding setup.',
          durationMinutes: input.serviceDuration,
          bufferMinutes: 0,
          priceMinor: input.servicePriceRupees * 100,
          isOnlineBookable: true,
          isActive: true,
          sortOrder: 1,
          eligibleStaffIds: [newStaffId],
        },
        ...prev.services,
      ],
      subscriptions: [
        {
          id: uid('sub'),
          tenantId: newTenantId,
          planName: 'Pro Plan',
          planCode: 'PRO_MONTHLY',
          priceMinor: 79900,
          staffLimit: 5,
          branchLimit: 1,
          status: 'trialing',
          trialEndsAt: `${today}T23:59:59+05:30`,
          currentPeriodStart: today,
          currentPeriodEnd: today,
          invoices: [],
        },
        ...prev.subscriptions,
      ],
    }));

    pushToast(`Created ${newTenant.name} & activated 14-day Pro trial!`, 'success');
    return newTenant;
  };

  const simulateIncomingOnlineBooking = () => {
    const branch = tenantBranches[0];
    const svc = tenantServices.find((s) => s.isActive && s.isOnlineBookable);
    if (!branch || !svc) return;

    const today = getLocalDateStr();
    const slots = computeAvailableSlots({
      branchId: branch.id,
      service: svc,
      dateStr: today,
      preferredStaffId: 'any',
      slotIntervalMinutes: activeTenant.policy.slotIntervalMinutes,
      allStaff: tenantStaff,
      businessHours: state.businessHours,
      closures: state.closures,
      staffSchedules: state.staffSchedules,
      staffBreaks: state.staffBreaks,
      staffLeaves: state.staffLeaves,
      bookings: state.bookings,
    });

    const pick = slots[Math.min(slots.length - 1, Math.floor(slots.length / 2))];
    if (!pick) {
      pushToast('No remaining open slots today to simulate — try tomorrow!', 'warning');
      return;
    }

    const demoNames = ['Karthik S', 'Adithya Menon', 'Fathima N', 'Rohan Varghese', 'Sneha R'];
    const name = demoNames[Math.floor(Math.random() * demoNames.length)];
    const phone = `9847${Math.floor(100000 + Math.random() * 899999)}`;

    const res = createBooking({
      tenantId: activeTenant.id,
      branchId: branch.id,
      serviceId: svc.id,
      staffId: 'any',
      date: today,
      startTime: pick.startTime,
      customerName: name,
      customerPhone: phone,
      notes: 'Simulated online customer booking',
      source: 'online',
    });

    if (res.ok && res.data) {
      pushToast(
        `New Online Booking! ${name} booked ${svc.name} at ${pick.startTime} (${res.data.bookingReference})`,
        'success',
      );
    }
  };

  const simulateWalkInArrival = () => {
    const branch = tenantBranches[0];
    const svc = tenantServices.find((s) => s.isActive);
    if (!branch || !svc) return;

    const walkNames = ['Anand Krishnan', 'Salman K', 'Nithin Raj', 'Athira P'];
    const name = walkNames[Math.floor(Math.random() * walkNames.length)];
    addWalkIn({
      branchId: branch.id,
      serviceId: svc.id,
      preferredStaffId: null,
      customerName: name,
      customerPhone: `9447${Math.floor(100000 + Math.random() * 899999)}`,
      notes: 'Simulated walk-in arrival',
    });
  };

  const adminUpdateTenantStatus = (tenantId: string, status: TenantStatus) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) => (t.id === tenantId ? { ...t, status } : t)),
      subscriptions: prev.subscriptions.map((s) =>
        s.tenantId === tenantId
          ? {
              ...s,
              status:
                status === 'active'
                  ? 'active'
                  : status === 'trial'
                    ? 'trialing'
                    : status === 'past_due'
                      ? 'past_due'
                      : 'suspended',
            }
          : s,
      ),
      auditLogs: [
        {
          id: uid('aud'),
          tenantId: null,
          actorName: 'Super Admin',
          actorRole: 'super_admin',
          action: 'TENANT_STATUS_UPDATED',
          entityType: 'tenant',
          entityId: tenantId,
          summary: `Platform Admin set tenant ${tenantId} status → ${status}`,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast(`Tenant status updated to ${status.toUpperCase()}`, 'info');
  };

  const adminExtendTrial = (tenantId: string, extraDays: number) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) => {
        if (s.tenantId !== tenantId) return s;
        const base = new Date(s.trialEndsAt);
        base.setDate(base.getDate() + extraDays);
        return {
          ...s,
          status: 'trialing',
          trialEndsAt: base.toISOString(),
        };
      }),
      auditLogs: [
        {
          id: uid('aud'),
          tenantId: null,
          actorName: 'Super Admin',
          actorRole: 'super_admin',
          action: 'TRIAL_EXTENDED',
          entityType: 'subscription',
          entityId: tenantId,
          summary: `Extended trial by +${extraDays} days`,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast(`Extended trial by +${extraDays} days`, 'success');
  };

  return (
    <DemoStoreContext.Provider
      value={{
        state,
        activeTenant,
        tenantBranches,
        tenantServices,
        tenantCategories,
        tenantStaff,
        tenantCustomers,
        tenantBookings,
        tenantQueue,
        tenantPayments,
        activeSubscription,
        toasts,
        dismissToast,
        pushToast,
        can,
        switchTenant,
        switchRole,
        switchStaffActor,
        resetDemoData,
        simulateIncomingOnlineBooking,
        simulateWalkInArrival,
        createBooking,
        updateBookingStatus,
        rescheduleBooking,
        addWalkIn,
        callWalkIn,
        startWalkInService,
        completeWalkIn,
        cancelWalkIn,
        reorderWalkIn,
        recordPayment,
        upsertService,
        toggleServiceArchive,
        upsertStaff,
        toggleStaffActive,
        updateStaffSchedule,
        addStaffLeave,
        upsertCustomer,
        updateTenantSettings,
        updateBranchHours,
        upsertBranch,
        createOnboardingTenant,
        adminUpdateTenantStatus,
        adminExtendTrial,
      }}
    >
      {children}
    </DemoStoreContext.Provider>
  );
};

export function useDemoStore(): DemoStoreContextValue {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) throw new Error('useDemoStore must be used inside DemoStoreProvider');
  return ctx;
}
