import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { sendSuccess, sendCreated, sendNoContent, getCursorParams } from '../utils/response';
import {
  getOrCreateDirectChat,
  listChats,
  getChat,
  getMessages,
  sendMessage,
  editMessage,
  deleteMessage,
  forwardMessage,
  markChatAsRead,
  archiveChat,
  unarchiveChat,
  searchMessagesInChat,
} from '../services/chat.service';
import { createSignedUploadUrl } from '../services/storage.service';
import {
  createDirectChatSchema,
  sendMessageSchema,
  editMessageSchema,
  deleteMessageSchema,
  forwardMessageSchema,
  uploadSignSchema,
} from '../validators/chat.validator';
import { getIO } from '../socket';
import { param } from '../utils/params';

export const createDirectChat = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { userId } = createDirectChatSchema.parse(req.body);
  const chat = await getOrCreateDirectChat(req.user!.id, userId);
  sendCreated(res, chat);
});

export const listChatsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const search = req.query.q ? String(req.query.q) : undefined;
  const archived = req.query.archived === 'true';
  const chats = await listChats(req.user!.id, { search, archived });
  sendSuccess(res, chats);
});

export const getChatHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const chat = await getChat(param(req.params.chatId), req.user!.id);
  sendSuccess(res, chat);
});

export const getMessagesHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { limit, cursor } = getCursorParams(req);
  const result = await getMessages(param(req.params.chatId), req.user!.id, {
    limit,
    cursor,
  });
  sendSuccess(res, result.messages, 200, {
    hasMore: result.hasMore,
    cursor: result.cursor,
  });
});

export const sendMessageHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const chatId = param(req.params.chatId);
  const input = sendMessageSchema.parse(req.body);
  const message = await sendMessage(chatId, req.user!.id, input);

  const io = getIO();
  io?.to(`chat:${chatId}`).emit('message:new', message);

  sendCreated(res, message);
});

export const editMessageHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { content } = editMessageSchema.parse(req.body);
  const message = await editMessage(param(req.params.messageId), req.user!.id, content);

  const io = getIO();
  io?.to(`chat:${message.chatId}`).emit('message:edit', {
    messageId: message.id,
    content: message.content,
    isEdited: true,
    editedAt: message.editedAt,
  });

  sendSuccess(res, message);
});

export const deleteMessageHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { forEveryone } = deleteMessageSchema.parse(req.body);
  const message = await deleteMessage(param(req.params.messageId), req.user!.id, forEveryone);

  const io = getIO();
  io?.to(`chat:${message.chatId}`).emit('message:delete', {
    messageId: message.id,
    forEveryone,
  });

  sendSuccess(res, message);
});

export const forwardMessageHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { chatId } = forwardMessageSchema.parse(req.body);
  const message = await forwardMessage(param(req.params.messageId), req.user!.id, chatId);

  const io = getIO();
  io?.to(`chat:${chatId}`).emit('message:new', message);

  sendCreated(res, message);
});

export const markReadHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const chatId = param(req.params.chatId);
  const result = await markChatAsRead(chatId, req.user!.id);

  const io = getIO();
  io?.to(`chat:${chatId}`).emit('message:read', {
    chatId,
    userId: req.user!.id,
    readAt: result.readAt,
  });

  sendSuccess(res, result);
});

export const archiveChatHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  await archiveChat(param(req.params.chatId), req.user!.id);
  sendNoContent(res);
});

export const unarchiveChatHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  await unarchiveChat(param(req.params.chatId), req.user!.id);
  sendNoContent(res);
});

export const searchMessagesHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const q = String(req.query.q ?? '');
  const messages = await searchMessagesInChat(param(req.params.chatId), req.user!.id, q);
  sendSuccess(res, messages);
});

export const signUploadHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = uploadSignSchema.parse(req.body);
  const result = await createSignedUploadUrl(
    req.user!.id,
    input.fileName,
    input.contentType,
    input.folder,
  );
  sendSuccess(res, result);
});
