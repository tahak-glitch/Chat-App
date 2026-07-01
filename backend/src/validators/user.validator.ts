import { z } from 'zod';

export const blockUserSchema = z.object({
  userId: z.string().cuid(),
});

export const reportSchema = z.object({
  type: z.enum(['USER', 'MESSAGE', 'LISTING', 'GROUP']),
  reportedUserId: z.string().cuid().optional(),
  reportedMessageId: z.string().cuid().optional(),
  reason: z.string().min(3).max(200),
  description: z.string().max(1000).optional(),
});

export const searchUsersSchema = z.object({
  q: z.string().min(1).max(100),
});
