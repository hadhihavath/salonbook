export type BusinessType = 'salon' | 'barber' | 'both';

export type RoleName =
  | 'super_admin'
  | 'owner'
  | 'manager'
  | 'receptionist'
  | 'staff';

export type PermissionCode =
  | 'business.manage'
  | 'branch.manage'
  | 'service.manage'
  | 'staff.manage'
  | 'schedule.manage'
  | 'booking.view_all'
  | 'booking.manage'
  | 'booking.manage_own'
  | 'customer.view'
  | 'customer.manage'
  | 'customer.notes_view'
  | 'payment.view'
  | 'payment.record'
  | 'report.view'
  | 'subscription.manage'
  | 'audit.view'
  | 'platform.admin';

export type TenantStatus = 'trial' | 'active' | 'past_due' | 'suspended' | 'closed';

export type SubscriptionStatus =
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'cancelled'
  | 'suspended'
  | 'expired';

export interface BookingPolicy {
  slotIntervalMinutes: 10 | 15 | 30;
  minNoticeMinutes: number;
  cancellationCutoffHours: number;
  bookingHorizonDays: number;
  allowGuestWalkIn: boolean;
  cancellationPolicyText: string;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  businessType: BusinessType;
  email: string;
  phone: string;
  tagline: string;
  description: string;
  accentColor: string;
  timezone: string;
  status: TenantStatus;
  policy: BookingPolicy;
  createdAt: string;
}

export interface Branch {
  id: string;
  tenantId: string;
  name: string;
  slug: string;
  phone: string;
  addressLine1: string;
  city: string;
  district: string;
  state: string;
  postalCode: string;
  isOnlineBookingEnabled: boolean;
  isActive: boolean;
}

export interface BusinessHours {
  id: string;
  branchId: string;
  weekday: number; // 0 = Sun, 1 = Mon ... 6 = Sat
  opensAt: string; // "09:30"
  closesAt: string; // "21:00"
  isClosed: boolean;
}

export interface BusinessClosure {
  id: string;
  branchId: string;
  date: string; // YYYY-MM-DD
  reason: string;
}

export interface ServiceCategory {
  id: string;
  tenantId: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Service {
  id: string;
  tenantId: string;
  categoryId: string;
  name: string;
  description: string;
  durationMinutes: number;
  bufferMinutes: number;
  priceMinor: number; // stored in paise (INR * 100)
  isOnlineBookable: boolean;
  isActive: boolean;
  sortOrder: number;
  eligibleStaffIds: string[];
}

export interface StaffProfile {
  id: string;
  tenantId: string;
  displayName: string;
  roleTitle: string;
  phone: string;
  email?: string;
  avatarColor: string;
  branchIds: string[];
  isBookable: boolean;
  isActive: boolean;
}

export interface StaffSchedule {
  id: string;
  staffId: string;
  branchId: string;
  weekday: number; // 0..6
  startsAt: string; // "09:30"
  endsAt: string; // "20:00"
  isActive: boolean;
}

export interface StaffBreak {
  id: string;
  staffId: string;
  branchId: string;
  weekday: number;
  startsAt: string;
  endsAt: string;
  label: string;
}

export interface StaffLeave {
  id: string;
  staffId: string;
  branchId: string;
  date: string; // YYYY-MM-DD
  startsAt: string; // "09:30"
  endsAt: string; // "21:00"
  status: 'requested' | 'approved' | 'rejected';
  reason: string;
}

export interface Customer {
  id: string;
  tenantId: string;
  fullName: string;
  phone: string;
  email?: string;
  notes?: string;
  marketingConsentAt?: string;
  createdAt: string;
}

export type BookingSource = 'online' | 'walk_in' | 'phone' | 'staff';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'in_service'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export interface BookingServiceSnapshot {
  id: string;
  serviceId: string;
  serviceNameSnapshot: string;
  durationMinutesSnapshot: number;
  bufferMinutesSnapshot: number;
  priceMinorSnapshot: number;
  assignedStaffId: string | null;
}

export interface BookingStatusHistory {
  id: string;
  fromStatus: BookingStatus | null;
  toStatus: BookingStatus;
  changedBy: string;
  reason?: string;
  changedAt: string;
}

export interface Booking {
  id: string;
  tenantId: string;
  branchId: string;
  customerId: string | null;
  primaryStaffId: string | null;
  bookingReference: string;
  source: BookingSource;
  status: BookingStatus;
  date: string; // YYYY-MM-DD (branch local date for crisp demo calendar)
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  customerNameSnapshot: string;
  customerPhoneSnapshot: string;
  notes?: string;
  cancellationReason?: string;
  services: BookingServiceSnapshot[];
  history: BookingStatusHistory[];
  createdAt: string;
}

export type WalkInStatus =
  | 'waiting'
  | 'called'
  | 'in_service'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export interface WalkInQueueEntry {
  id: string;
  tenantId: string;
  branchId: string;
  bookingId: string | null;
  customerId: string | null;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  durationMinutes: number;
  priceMinor: number;
  queueDate: string; // YYYY-MM-DD
  queueNumber: number;
  status: WalkInStatus;
  preferredStaffId: string | null;
  assignedStaffId: string | null;
  joinedAt: string;
  calledAt?: string;
  startedAt?: string;
  completedAt?: string;
  notes?: string;
}

export type PaymentMethod = 'cash' | 'upi' | 'card' | 'other';
export type PaymentStatus = 'recorded' | 'refunded' | 'voided';

export interface Payment {
  id: string;
  tenantId: string;
  branchId: string;
  bookingId: string;
  amountMinor: number;
  method: PaymentMethod;
  status: PaymentStatus;
  reference?: string;
  notes?: string;
  receivedAt: string;
  recordedBy: string;
}

export interface SubscriptionInvoice {
  id: string;
  invoiceNumber: string;
  amountMinor: number;
  status: 'paid' | 'pending' | 'failed';
  paidAt: string;
  periodLabel: string;
}

export interface Subscription {
  id: string;
  tenantId: string;
  planName: string;
  planCode: string;
  priceMinor: number;
  staffLimit: number;
  branchLimit: number;
  status: SubscriptionStatus;
  trialEndsAt: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  invoices: SubscriptionInvoice[];
}

export interface NotificationLog {
  id: string;
  tenantId: string;
  bookingId?: string;
  channel: 'email' | 'sms' | 'whatsapp' | 'in_app';
  recipient: string;
  event: string;
  status: 'queued' | 'sent' | 'failed';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  tenantId: string | null;
  actorName: string;
  actorRole: RoleName;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface DemoState {
  activeTenantId: string;
  activeRole: RoleName;
  activeStaffActorId: string;
  demoToday: string; // Fixed or dynamic today YYYY-MM-DD
  tenants: Tenant[];
  branches: Branch[];
  businessHours: BusinessHours[];
  closures: BusinessClosure[];
  categories: ServiceCategory[];
  services: Service[];
  staff: StaffProfile[];
  staffSchedules: StaffSchedule[];
  staffBreaks: StaffBreak[];
  staffLeaves: StaffLeave[];
  customers: Customer[];
  bookings: Booking[];
  walkInQueue: WalkInQueueEntry[];
  payments: Payment[];
  subscriptions: Subscription[];
  notifications: NotificationLog[];
  auditLogs: AuditLog[];
}
