const connectedUsers = new Map<string, Set<string>>();

export function addConnection(userId: string, socketId: string): void {
  if (!connectedUsers.has(userId)) {
    connectedUsers.set(userId, new Set());
  }
  connectedUsers.get(userId)!.add(socketId);
}

export function removeConnection(userId: string, socketId: string): boolean {
  const sockets = connectedUsers.get(userId);
  if (!sockets) return true;
  sockets.delete(socketId);
  if (sockets.size === 0) {
    connectedUsers.delete(userId);
    return true;
  }
  return false;
}

export function isUserOnline(userId: string): boolean {
  return connectedUsers.has(userId) && connectedUsers.get(userId)!.size > 0;
}
