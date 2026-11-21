import type { User, Role, UserPermission, Permission } from '../generated/prisma/client';

export type AuthenticatedUser = User & {
  role: Role;
  permissions: (UserPermission & { permission: Permission })[];
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export {};
