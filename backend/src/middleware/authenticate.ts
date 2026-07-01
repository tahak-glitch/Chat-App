import { Response, NextFunction } from 'express';
import { AppError } from './errorHandler';
import { AuthRequest } from './auth';
import { verifySupabaseToken } from '../services/supabase.service';
import { findUserBySupabaseId } from '../services/auth.service';

export async function authenticate(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
    }

    const token = authHeader.slice(7);
    const payload = verifySupabaseToken(token);

    const user = await findUserBySupabaseId(payload.sub);
    if (!user || user.deletedAt) {
      throw new AppError(401, 'User not registered. Call POST /auth/sync first.', 'USER_NOT_SYNCED');
    }

    req.user = {
      id: user.id,
      supabaseUserId: user.supabaseUserId,
      email: user.email,
      role: user.role,
      societyId: user.societyId,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export async function optionalAuthenticate(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      next();
      return;
    }

    const token = authHeader.slice(7);
    const payload = verifySupabaseToken(token);
    const user = await findUserBySupabaseId(payload.sub);

    if (user && !user.deletedAt) {
      req.user = {
        id: user.id,
        supabaseUserId: user.supabaseUserId,
        email: user.email,
        role: user.role,
        societyId: user.societyId,
      };
    }

    next();
  } catch {
    next();
  }
}
