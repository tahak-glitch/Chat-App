import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { sendSuccess, sendNoContent } from '../utils/response';
import { blockUser, unblockUser, getBlockedUserIds, searchUsers } from '../services/block.service';
import { createReport } from '../services/chat.service';
import { blockUserSchema, reportSchema } from '../validators/user.validator';
import prisma from '../prisma/client';
import { param } from '../utils/params';

export const searchUsersHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const q = String(req.query.q ?? '');
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  const users = await searchUsers(q, req.user!.id, user?.societyId);
  sendSuccess(res, users);
});

export const blockUserHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { userId } = blockUserSchema.parse({ userId: param(req.params.userId) });
  await blockUser(req.user!.id, userId);
  sendNoContent(res);
});

export const unblockUserHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  await unblockUser(req.user!.id, param(req.params.userId));
  sendNoContent(res);
});

export const listBlockedHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const blockedIds = await getBlockedUserIds(req.user!.id);
  const users = await prisma.user.findMany({
    where: { id: { in: blockedIds } },
    select: { id: true, name: true, avatarUrl: true },
  });
  sendSuccess(res, users);
});

export const reportHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = reportSchema.parse(req.body);
  const report = await createReport(req.user!.id, input);
  sendSuccess(res, report, 201);
});
