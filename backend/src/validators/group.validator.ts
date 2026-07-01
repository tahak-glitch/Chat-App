import { z } from 'zod';

export const joinByInviteSchema = z.object({
  inviteCode: z.string().min(6).max(20),
});

export const updateMemberRoleSchema = z.object({
  role: z.enum(['MEMBER', 'MODERATOR', 'ADMIN']),
});

export const muteGroupSchema = z.object({
  hours: z.number().int().min(1).max(168).optional(),
});

export const createAnnouncementSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(5000),
  isPinned: z.boolean().optional(),
});

export const createPollSchema = z.object({
  question: z.string().min(1).max(500),
  isMultipleChoice: z.boolean().optional(),
  expiresAt: z.string().datetime().optional(),
  options: z.array(z.string().min(1).max(200)).min(2).max(10),
});

export const votePollSchema = z.object({
  optionIds: z.array(z.string().cuid()).min(1),
});

export const createEventSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional(),
  location: z.string().max(300).optional(),
  coverImageUrl: z.string().url().optional(),
  maxAttendees: z.number().int().positive().optional(),
});

export const rsvpEventSchema = z.object({
  status: z.enum(['GOING', 'INTERESTED', 'NOT_GOING']),
});

export const pinMessageSchema = z.object({
  messageId: z.string().cuid(),
});

export const createGroupSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  type: z.enum(['CUSTOM', 'RESIDENTS', 'COMMITTEE', 'SECURITY', 'MAINTENANCE', 'EVENTS', 'BUY_SELL', 'ANNOUNCEMENTS']).optional(),
  isPrivate: z.boolean().optional(),
});
