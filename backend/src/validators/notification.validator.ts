import { z } from 'zod';

export const listNotificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
  unreadOnly: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});

export const updateNotificationSettingsSchema = z.object({
  pushEnabled: z.boolean().optional(),
  messagesEnabled: z.boolean().optional(),
  groupsEnabled: z.boolean().optional(),
  marketplaceEnabled: z.boolean().optional(),
  announcementsEnabled: z.boolean().optional(),
});

export const registerFcmTokenSchema = z.object({
  token: z.string().min(1),
});
