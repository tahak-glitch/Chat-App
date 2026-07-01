import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { sendSuccess, sendNoContent } from '../utils/response';
import { param } from '../utils/params';
import {
  getDashboardStats,
  listReports,
  getReport,
  reviewReport,
  listUsers,
  updateUserAdmin,
  listPendingMembers,
  approveMember,
  rejectMember,
  listSocieties,
  updateSociety,
  listAuditLogs,
  removeListingAdmin,
} from '../services/admin.service';
import {
  listReportsQuerySchema,
  reviewReportSchema,
  listUsersQuerySchema,
  updateUserAdminSchema,
  updateSocietySchema,
  listAuditLogsQuerySchema,
} from '../validators/admin.validator';

function actor(req: AuthRequest) {
  return {
    id: req.user!.id,
    role: req.user!.role,
    societyId: req.user!.societyId,
  };
}

export const dashboardHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const stats = await getDashboardStats(actor(req));
  sendSuccess(res, stats);
});

export const listReportsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const query = listReportsQuerySchema.parse(req.query);
  const result = await listReports(actor(req), query);
  sendSuccess(res, result.reports, 200, {
    page: result.page,
    limit: result.limit,
    total: result.total,
    hasMore: result.hasMore,
  });
});

export const getReportHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const report = await getReport(param(req.params.reportId), actor(req));
  sendSuccess(res, report);
});

export const reviewReportHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = reviewReportSchema.parse(req.body);
  const report = await reviewReport(
    param(req.params.reportId),
    actor(req),
    input,
    req.ip,
  );
  sendSuccess(res, report);
});

export const listUsersHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const query = listUsersQuerySchema.parse(req.query);
  const result = await listUsers(actor(req), query);
  sendSuccess(res, result.users, 200, {
    page: result.page,
    limit: result.limit,
    total: result.total,
    hasMore: result.hasMore,
  });
});

export const updateUserHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = updateUserAdminSchema.parse(req.body);
  const user = await updateUserAdmin(
    param(req.params.userId),
    actor(req),
    input,
    req.ip,
  );
  sendSuccess(res, user);
});

export const pendingMembersHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const members = await listPendingMembers(actor(req));
  sendSuccess(res, members);
});

export const approveMemberHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await approveMember(param(req.params.memberId), actor(req), req.ip);
  sendSuccess(res, result);
});

export const rejectMemberHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await rejectMember(param(req.params.memberId), actor(req), req.ip);
  sendSuccess(res, result);
});

export const listSocietiesHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const societies = await listSocieties(actor(req));
  sendSuccess(res, societies);
});

export const updateSocietyHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = updateSocietySchema.parse(req.body);
  const society = await updateSociety(
    param(req.params.societyId),
    actor(req),
    input,
    req.ip,
  );
  sendSuccess(res, society);
});

export const listAuditLogsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const query = listAuditLogsQuerySchema.parse(req.query);
  const result = await listAuditLogs(actor(req), query);
  sendSuccess(res, result.logs, 200, {
    page: result.page,
    limit: result.limit,
    total: result.total,
    hasMore: result.hasMore,
  });
});

export const removeListingHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await removeListingAdmin(param(req.params.listingId), actor(req), req.ip);
  sendSuccess(res, result);
});
