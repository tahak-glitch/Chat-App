import { io, Socket } from 'socket.io-client';
import { env } from '@/utils/env';

export type CommunexSocket = Socket;

let socket: CommunexSocket | null = null;

export function connectSocket(accessToken: string): CommunexSocket {
  if (socket?.connected) return socket;

  socket = io(env.socketUrl, {
    auth: { token: accessToken },
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => {
    console.log('[Socket] Connected');
  });

  socket.on('disconnect', (reason) => {
    console.log('[Socket] Disconnected:', reason);
  });

  socket.on('connect_error', (error) => {
    console.error('[Socket] Connection error:', error.message);
  });

  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function getSocket(): CommunexSocket | null {
  return socket;
}
