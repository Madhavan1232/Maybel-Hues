import { Role } from '../generated/prisma/client';

export { Role };

export interface SessionUser {
  id: string;
  email: string;
  name?: string | null;
  role: Role;
  image?: string | null;
}

export interface AuthSession {
  user: SessionUser;
  expires: string;
}

export type PermissionCheck = (userRole?: Role) => boolean;
