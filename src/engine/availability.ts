import {
  Booking,
  BusinessClosure,
  BusinessHours,
  Service,
  StaffBreak,
  StaffLeave,
  StaffProfile,
  StaffSchedule,
} from '../types/domain';

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12h(hhmm: string): string {
  const [hRaw, m] = hhmm.split(':').map(Number);
  const period = hRaw >= 12 ? 'PM' : 'AM';
  const h = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${h}:${String(m).padStart(2, '0')} ${period}`;
}

export function getWeekday(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
}

export function isBlockingStatus(status: Booking['status']): boolean {
  return status !== 'cancelled' && status !== 'no_show';
}

export interface TimeInterval {
  start: number;
  end: number;
}

function intervalsOverlap(a: TimeInterval, b: TimeInterval): boolean {
  return a.start < b.end && b.start < a.end;
}

export interface SlotOption {
  startTime: string;
  endTime: string;
  availableStaffIds: string[];
}

/**
 * Checks whether a specific staff member can accommodate [startMin, endMin + buffer]
 * on `dateStr` at `branchId`, respecting business hours, closures, staff shift,
 * breaks, approved leaves, and existing blocking bookings.
 */
export function isStaffAvailableForInterval(params: {
  staffId: string;
  branchId: string;
  dateStr: string;
  startMin: number;
  durationMinutes: number;
  bufferMinutes: number;
  businessHours: BusinessHours[];
  closures: BusinessClosure[];
  staffSchedules: StaffSchedule[];
  staffBreaks: StaffBreak[];
  staffLeaves: StaffLeave[];
  bookings: Booking[];
  ignoreBookingId?: string;
}): { available: boolean; reason?: string } {
  const {
    staffId,
    branchId,
    dateStr,
    startMin,
    durationMinutes,
    bufferMinutes,
    businessHours,
    closures,
    staffSchedules,
    staffBreaks,
    staffLeaves,
    bookings,
    ignoreBookingId,
  } = params;

  const endMinWithBuffer = startMin + durationMinutes + bufferMinutes;
  const endMin = startMin + durationMinutes;

  // 1. Check branch closures
  const closure = closures.find((c) => c.branchId === branchId && c.date === dateStr);
  if (closure) {
    return { available: false, reason: `Branch closed: ${closure.reason}` };
  }

  // 2. Check branch opening hours
  const weekday = getWeekday(dateStr);
  const bh = businessHours.find((b) => b.branchId === branchId && b.weekday === weekday);
  if (!bh || bh.isClosed) {
    return { available: false, reason: 'Branch is closed on this day' };
  }
  const branchOpen = timeToMinutes(bh.opensAt);
  const branchClose = timeToMinutes(bh.closesAt);
  if (startMin < branchOpen || endMin > branchClose) {
    return { available: false, reason: 'Outside branch operating hours' };
  }

  // 3. Check staff schedule for weekday + branch
  const shift = staffSchedules.find(
    (s) =>
      s.staffId === staffId &&
      s.branchId === branchId &&
      s.weekday === weekday &&
      s.isActive,
  );
  if (!shift) {
    return { available: false, reason: 'Staff not scheduled at this branch on selected day' };
  }
  const shiftStart = timeToMinutes(shift.startsAt);
  const shiftEnd = timeToMinutes(shift.endsAt);
  if (startMin < shiftStart || endMin > shiftEnd) {
    return { available: false, reason: 'Outside staff shift hours' };
  }

  const candidateServiceInterval: TimeInterval = { start: startMin, end: endMin };
  const candidateBufferedInterval: TimeInterval = { start: startMin, end: endMinWithBuffer };

  // 4. Check staff breaks
  const breaks = staffBreaks.filter(
    (b) => b.staffId === staffId && b.branchId === branchId && b.weekday === weekday,
  );
  for (const br of breaks) {
    if (
      intervalsOverlap(candidateServiceInterval, {
        start: timeToMinutes(br.startsAt),
        end: timeToMinutes(br.endsAt),
      })
    ) {
      return { available: false, reason: `Overlaps with staff break (${br.label})` };
    }
  }

  // 5. Check approved staff leaves
  const leaves = staffLeaves.filter(
    (l) =>
      l.staffId === staffId &&
      l.branchId === branchId &&
      l.date === dateStr &&
      l.status === 'approved',
  );
  for (const lv of leaves) {
    if (
      intervalsOverlap(candidateServiceInterval, {
        start: timeToMinutes(lv.startsAt),
        end: timeToMinutes(lv.endsAt),
      })
    ) {
      return { available: false, reason: `Staff on approved leave (${lv.reason})` };
    }
  }

  // 6. Check existing blocking bookings + their buffers
  const conflictingBooking = bookings.find((bk) => {
    if (bk.id === ignoreBookingId) return false;
    if (bk.branchId !== branchId || bk.date !== dateStr) return false;
    if (!isBlockingStatus(bk.status)) return false;
    if (bk.primaryStaffId !== staffId) return false;

    const bkStart = timeToMinutes(bk.startTime);
    const totalBuffer = bk.services.reduce((acc, s) => acc + s.bufferMinutesSnapshot, 0);
    const bkEndWithBuffer = timeToMinutes(bk.endTime) + totalBuffer;

    return intervalsOverlap(candidateBufferedInterval, {
      start: bkStart,
      end: bkEndWithBuffer,
    });
  });

  if (conflictingBooking) {
    return {
      available: false,
      reason: `Conflicts with ${conflictingBooking.bookingReference} (${formatTime12h(
        conflictingBooking.startTime,
      )} - ${formatTime12h(conflictingBooking.endTime)})`,
    };
  }

  return { available: true };
}

/**
 * Generates all valid bookable time slots for a branch, service, date, and optional staff.
 * Implements PRD §4.5 availability calculation.
 */
export function computeAvailableSlots(params: {
  branchId: string;
  service: Service;
  dateStr: string;
  preferredStaffId: string | 'any';
  slotIntervalMinutes: number;
  allStaff: StaffProfile[];
  businessHours: BusinessHours[];
  closures: BusinessClosure[];
  staffSchedules: StaffSchedule[];
  staffBreaks: StaffBreak[];
  staffLeaves: StaffLeave[];
  bookings: Booking[];
}): SlotOption[] {
  const {
    branchId,
    service,
    dateStr,
    preferredStaffId,
    slotIntervalMinutes,
    allStaff,
    businessHours,
    closures,
    staffSchedules,
    staffBreaks,
    staffLeaves,
    bookings,
  } = params;

  const weekday = getWeekday(dateStr);
  const bh = businessHours.find((b) => b.branchId === branchId && b.weekday === weekday);
  if (!bh || bh.isClosed) return [];
  if (closures.some((c) => c.branchId === branchId && c.date === dateStr)) return [];

  const eligibleStaff = allStaff.filter(
    (st) =>
      st.isActive &&
      st.isBookable &&
      st.branchIds.includes(branchId) &&
      service.eligibleStaffIds.includes(st.id) &&
      (preferredStaffId === 'any' || st.id === preferredStaffId),
  );

  if (eligibleStaff.length === 0) return [];

  const openMin = timeToMinutes(bh.opensAt);
  const closeMin = timeToMinutes(bh.closesAt);
  const slots: SlotOption[] = [];

  for (
    let startMin = openMin;
    startMin + service.durationMinutes <= closeMin;
    startMin += slotIntervalMinutes
  ) {
    const availableStaffIds: string[] = [];

    for (const st of eligibleStaff) {
      const check = isStaffAvailableForInterval({
        staffId: st.id,
        branchId,
        dateStr,
        startMin,
        durationMinutes: service.durationMinutes,
        bufferMinutes: service.bufferMinutes,
        businessHours,
        closures,
        staffSchedules,
        staffBreaks,
        staffLeaves,
        bookings,
      });
      if (check.available) {
        availableStaffIds.push(st.id);
      }
    }

    if (availableStaffIds.length > 0) {
      slots.push({
        startTime: minutesToTime(startMin),
        endTime: minutesToTime(startMin + service.durationMinutes),
        availableStaffIds,
      });
    }
  }

  return slots;
}
