import { Server, Socket } from 'socket.io';
import {
  sendMessage,
  markMessageDelivered,
  markMessageRead,
  markChatAsRead,
  setTyping,
} from '../../services/chat.service';
import { sendMessageSchema } from '../../validators/chat.validator';
import { AppError } from '../../middleware/errorHandler';
import { notifyNewMessage } from '../../services/notification.service';
import prisma from '../../prisma/client';
import { z } from 'zod';

const socketSendSchema = sendMessageSchema.extend({
  chatId: z.string().cuid(),
});

export interface AuthenticatedSocket extends Socket {
  data: {
    userId: string;
    supabaseUserId: string;
  };
}

export function registerChatHandlers(io: Server, socket: AuthenticatedSocket): void {
  const userId = socket.data.userId;

  socket.on('message:send', async (payload, callback) => {
    try {
      const { chatId, ...input } = socketSendSchema.parse(payload);
      const message = await sendMessage(chatId, userId, input);

      io.to(`chat:${chatId}`).emit('message:new', message);

      notifyNewMessage(message, userId).catch(console.error);

      callback?.({ success: true, message });
    } catch (error) {
      const message = error instanceof AppError ? error.message : 'Failed to send message';
      callback?.({ success: false, error: message });
    }
  });

  socket.on('message:delivered', async (data: { messageId: string }) => {
    try {
      const result = await markMessageDelivered(data.messageId, userId);
      if (result) {
        const msg = await prisma.message.findUnique({ where: { id: data.messageId } });
        if (msg) {
          io.to(`user:${msg.senderId}`).emit('message:delivered', result);
        }
      }
    } catch (error) {
      console.error('[Socket] message:delivered error:', error);
    }
  });

  socket.on('message:read', async (data: { messageId?: string; chatId?: string }) => {
    try {
      if (data.chatId) {
        const result = await markChatAsRead(data.chatId, userId);
        socket.to(`chat:${data.chatId}`).emit('message:read', {
          chatId: data.chatId,
          userId,
          readAt: result.readAt,
        });
      } else if (data.messageId) {
        const result = await markMessageRead(data.messageId, userId);
        if (result) {
          socket.to(`chat:${result.chatId}`).emit('message:read', result);
        }
      }
    } catch (error) {
      console.error('[Socket] message:read error:', error);
    }
  });

  socket.on('typing:start', async (data: { chatId: string }) => {
    try {
      await setTyping(data.chatId, userId, true);
      socket.to(`chat:${data.chatId}`).emit('typing:indicator', {
        chatId: data.chatId,
        userId,
        isTyping: true,
      });
    } catch (error) {
      console.error('[Socket] typing:start error:', error);
    }
  });

  socket.on('typing:stop', async (data: { chatId: string }) => {
    try {
      await setTyping(data.chatId, userId, false);
      socket.to(`chat:${data.chatId}`).emit('typing:indicator', {
        chatId: data.chatId,
        userId,
        isTyping: false,
      });
    } catch (error) {
      console.error('[Socket] typing:stop error:', error);
    }
  });
}
