import { PermissionCode, RoleName } from '../types/domain';

export const ROLE_LABELS: Record<RoleName, string> = {
  owner: 'Salon Owner',
  manager: 'Branch Manager',
  receptionist: 'Receptionist',
  staff: 'Staff / Barber',
  super_admin: 'Super Admin (Platform)',
};

export const ROLE_PERMISSIONS: Record<RoleName, PermissionCode[]> = {
  super_admin: [
    'platform.admin',
    'audit.view',
    'subscription.manage',
    'business.manage',
    'branch.manage',
    'service.manage',
    'staff.manage',
    'schedule.manage',
    'booking.view_all',
    'booking.manage',
    'customer.view',
    'customer.manage',
    'customer.notes_view',
    'payment.view',
    'payment.record',
    'report.view',
  ],
  owner: [
    'business.manage',
    'branch.manage',
    'service.manage',
    'staff.manage',
    'schedule.manage',
    'booking.view_all',
    'booking.manage',
    'customer.view',
    'customer.manage',
    'customer.notes_view',
    'payment.view',
    'payment.record',
    'report.view',
    'subscription.manage',
    'audit.view',
  ],
  manager: [
    'service.manage',
    'staff.manage',
    'schedule.manage',
    'booking.view_all',
    'booking.manage',
    'customer.view',
    'customer.manage',
    'customer.notes_view',
    'payment.view',
    'payment.record',
    'report.view',
  ],
  receptionist: [
    'booking.view_all',
    'booking.manage',
    'customer.view',
    'customer.manage',
    'payment.view',
    'payment.record',
  ],
  staff: ['booking.manage_own', 'customer.view'],
};

export function hasPermission(role: RoleName, permission: PermissionCode): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
