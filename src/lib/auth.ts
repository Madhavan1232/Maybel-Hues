import { Role } from '@/types/auth';

/**
 * Checks if the provided role is ADMIN.
 */
export function isAdmin(role?: Role): boolean {
  return role === Role.ADMIN;
}

/**
 * Checks if the provided role is CUSTOMER.
 */
export function isCustomer(role?: Role): boolean {
  return role === Role.CUSTOMER;
}

/**
 * Validates if the user role meets the target required role.
 */
export function hasRequiredRole(userRole: Role | undefined, requiredRole: Role): boolean {
  if (!userRole) return false;
  if (userRole === Role.ADMIN) return true; // ADMIN has superuser privileges
  return userRole === requiredRole;
}
