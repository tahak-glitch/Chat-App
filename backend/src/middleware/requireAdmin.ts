import { Response, NextFunction } from 'express';
import { AppError } from './errorHandler';
import { AuthRequest } from './auth';

export function requireAdmin(req: AuthRequest, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new AppError(401, 'Authentication required', 'UNAUTHORIZED'));
    return;
  }
  if (!['ADMIN', 'SUPER_ADMIN'].includes(req.user.role)) {
    next(new AppError(403, 'Admin access required', 'FORBIDDEN'));
    return;
  }
  if (req.user.role === 'ADMIN' && !req.user.societyId) {
    next(new AppError(403, 'Society admin must belong to a society', 'FORBIDDEN'));
    return;
  }
  next();
}

export function requireSuperAdmin(req: AuthRequest, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new AppError(401, 'Authentication required', 'UNAUTHORIZED'));
    return;
  }
  if (req.user.role !== 'SUPER_ADMIN') {
    next(new AppError(403, 'Super admin access required', 'FORBIDDEN'));
    return;
  }
  next();
}
