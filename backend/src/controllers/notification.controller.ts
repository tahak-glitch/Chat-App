import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { sendSuccess, sendNoContent } from '../utils/response';
import { param } from '../utils/params';
import {
  listNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getSettings,
  updateSettings,
  registerFcmToken,
} from '../services/notification.service';
import {
  listNotificationsQuerySchema,
  updateNotificationSettingsSchema,
  registerFcmTokenSchema,
} from '../validators/notification.validator';

export const listNotificationsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const query = listNotificationsQuerySchema.parse(req.query);
  const result = await listNotifications(req.user!.id, query);
  sendSuccess(res, result.notifications, 200, {
    page: result.page,
    limit: result.limit,
    total: result.total,
    hasMore: result.hasMore,
  });
});

export const unreadCountHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await getUnreadCount(req.user!.id);
  sendSuccess(res, result);
});

export const markAsReadHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const notification = await markAsRead(param(req.params.notificationId), req.user!.id);
  sendSuccess(res, notification);
});

export const markAllAsReadHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  await markAllAsRead(req.user!.id);
  sendNoContent(res);
});

export const deleteNotificationHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  await deleteNotification(param(req.params.notificationId), req.user!.id);
  sendNoContent(res);
});

export const getSettingsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const settings = await getSettings(req.user!.id);
  sendSuccess(res, settings);
});

export const updateSettingsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = updateNotificationSettingsSchema.parse(req.body);
  const settings = await updateSettings(req.user!.id, input);
  sendSuccess(res, settings);
});

export const registerFcmTokenHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { token } = registerFcmTokenSchema.parse(req.body);
  await registerFcmToken(req.user!.id, token);
  sendNoContent(res);
});
