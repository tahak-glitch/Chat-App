import { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { config } from '../config';
import { verifySupabaseToken } from '../services/supabase.service';
import { findUserBySupabaseId, updateUserStatus } from '../services/auth.service';
import { addConnection, removeConnection } from './presence';
import { registerChatHandlers, type AuthenticatedSocket } from './handlers/chat.handlers';

export function initializeSocket(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: {
      origin: config.cors.origins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.use(async (socket, next) => {
    try {
      const token =
        (socket.handshake.auth?.token as string | undefined) ??
        socket.handshake.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const payload = verifySupabaseToken(token);
      const user = await findUserBySupabaseId(payload.sub);

      if (!user || user.deletedAt) {
        return next(new Error('User not registered'));
      }

      socket.data.userId = user.id;
      socket.data.supabaseUserId = user.supabaseUserId;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.data.userId;
    console.log(`[Socket] User ${userId} connected: ${socket.id}`);

    addConnection(userId, socket.id);
    socket.join(`user:${userId}`);

    updateUserStatus(userId, 'ONLINE').catch(console.error);
    io.emit('user:status', { userId, status: 'ONLINE' });

    registerChatHandlers(io, socket);

    socket.on('chat:join', (data: { chatId: string }) => {
      socket.join(`chat:${data.chatId}`);
    });

    socket.on('chat:leave', (data: { chatId: string }) => {
      socket.leave(`chat:${data.chatId}`);
    });

    socket.on('disconnect', () => {
      const wentOffline = removeConnection(userId, socket.id);
      if (wentOffline) {
        updateUserStatus(userId, 'OFFLINE').catch(console.error);
        io.emit('user:status', { userId, status: 'OFFLINE' });
      }
      console.log(`[Socket] User ${userId} disconnected: ${socket.id}`);
    });
  });

  return io;
}

export function getIO(): Server | null {
  return (globalThis as { __io?: Server }).__io ?? null;
}

export function setIO(io: Server): void {
  (globalThis as { __io?: Server }).__io = io;
}

export { isUserOnline } from './presence';
