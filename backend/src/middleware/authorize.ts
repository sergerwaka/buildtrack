import type { Request, Response, NextFunction } from 'express';

import { AppError } from '../utils/AppError';

export function authorizeRoles(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'Authentication required', 'UNAUTHENTICATED'));
      return;
    }
    if (!roles.includes(req.user.role.name)) {
      next(new AppError(403, 'Insufficient role', 'FORBIDDEN_ROLE'));
      return;
    }
    next();
  };
}

export function authorizePermissions(...permissions: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'Authentication required', 'UNAUTHENTICATED'));
      return;
    }
    const granted = new Set(
      req.user.permissions
        .filter((up) => up.isActive)
        .map((up) => up.permission?.name)
        .filter((n): n is string => Boolean(n)),
    );

    const missing = permissions.filter((p) => !granted.has(p));
    if (missing.length > 0) {
      next(new AppError(403, `Missing permissions: ${missing.join(', ')}`, 'FORBIDDEN_PERMISSION'));
      return;
    }
    next();
  };
}
