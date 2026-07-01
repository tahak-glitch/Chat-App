import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { sendSuccess, sendNoContent } from '../utils/response';
import {
  syncUser,
  getUserProfile,
  updateUserProfile,
  softDeleteUser,
  updateUserStatus,
} from '../services/auth.service';
import { verifySupabaseToken } from '../services/supabase.service';
import { syncUserSchema, updateProfileSchema } from '../validators/auth.validator';
import { AppError } from '../middleware/errorHandler';

export const syncUserHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
  }

  const token = authHeader.slice(7);
  const payload = verifySupabaseToken(token);
  const input = syncUserSchema.parse(req.body);

  const profile = await syncUser(payload.sub, input);
  sendSuccess(res, profile);
});

export const getMeHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const profile = await getUserProfile(req.user!.id);
  sendSuccess(res, profile);
});

export const updateProfileHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = updateProfileSchema.parse(req.body);
  const profile = await updateUserProfile(req.user!.id, input);
  sendSuccess(res, profile);
});

export const deleteAccountHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  await softDeleteUser(req.user!.id);
  sendNoContent(res);
});

export const updateStatusHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status } = req.body as { status: 'ONLINE' | 'OFFLINE' | 'AWAY' };
  if (!['ONLINE', 'OFFLINE', 'AWAY'].includes(status)) {
    throw new AppError(400, 'Invalid status', 'VALIDATION_ERROR');
  }
  await updateUserStatus(req.user!.id, status);
  sendSuccess(res, { status });
});
