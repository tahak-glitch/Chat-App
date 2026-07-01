import { z } from 'zod';

export const createDirectChatSchema = z.object({
  userId: z.string().cuid(),
});

export const sendMessageSchema = z.object({
  type: z.enum(['TEXT', 'IMAGE', 'VIDEO', 'DOCUMENT', 'VOICE']).default('TEXT'),
  content: z.string().max(5000).optional(),
  mediaUrl: z.string().url().optional(),
  mediaType: z.string().optional(),
  mediaSize: z.number().int().positive().optional(),
  mediaDuration: z.number().int().positive().optional(),
  thumbnailUrl: z.string().url().optional(),
  replyToId: z.string().cuid().optional(),
  contentEncrypted: z.string().optional(),
  encryptionKeyId: z.string().optional(),
});

export const editMessageSchema = z.object({
  content: z.string().min(1).max(5000),
});

export const deleteMessageSchema = z.object({
  forEveryone: z.boolean().default(false),
});

export const forwardMessageSchema = z.object({
  chatId: z.string().cuid(),
});

export const searchChatsSchema = z.object({
  q: z.string().min(1).max(100),
});

export const uploadSignSchema = z.object({
  fileName: z.string().min(1).max(255),
  contentType: z.string().min(1),
  folder: z.enum(['images', 'videos', 'documents', 'voice']).default('images'),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type EditMessageInput = z.infer<typeof editMessageSchema>;
