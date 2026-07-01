import { apiClient } from './api';
import type { Chat, Message, MessageType } from '@/types';

export interface SendMessagePayload {
  type?: MessageType;
  content?: string;
  mediaUrl?: string;
  mediaType?: string;
  mediaSize?: number;
  mediaDuration?: number;
  thumbnailUrl?: string;
  replyToId?: string;
}

export async function fetchChats(params?: { q?: string; archived?: boolean }): Promise<Chat[]> {
  const query = new URLSearchParams();
  if (params?.q) query.set('q', params.q);
  if (params?.archived) query.set('archived', 'true');
  const qs = query.toString();
  const response = await apiClient.get<Chat[]>(`/chats${qs ? `?${qs}` : ''}`);
  return response.data ?? [];
}

export async function createDirectChat(userId: string): Promise<Chat> {
  const response = await apiClient.post<Chat>('/chats/direct', { userId });
  if (!response.data) throw new Error('Failed to create chat');
  return response.data;
}

export async function fetchChat(chatId: string): Promise<Chat> {
  const response = await apiClient.get<Chat>(`/chats/${chatId}`);
  if (!response.data) throw new Error('Chat not found');
  return response.data;
}

export async function fetchMessages(
  chatId: string,
  cursor?: string,
): Promise<{ messages: Message[]; hasMore: boolean; cursor?: string }> {
  const qs = cursor ? `?cursor=${encodeURIComponent(cursor)}&limit=30` : '?limit=30';
  const response = await apiClient.get<Message[]>(`/chats/${chatId}/messages${qs}`);
  return {
    messages: response.data ?? [],
    hasMore: response.meta?.hasMore ?? false,
    cursor: response.meta?.cursor,
  };
}

export async function sendMessageApi(chatId: string, payload: SendMessagePayload): Promise<Message> {
  const response = await apiClient.post<Message>(`/chats/${chatId}/messages`, payload);
  if (!response.data) throw new Error('Failed to send message');
  return response.data;
}

export async function editMessageApi(messageId: string, content: string): Promise<Message> {
  const response = await apiClient.patch<Message>(`/chats/messages/${messageId}`, { content });
  if (!response.data) throw new Error('Failed to edit message');
  return response.data;
}

export async function deleteMessageApi(
  messageId: string,
  forEveryone = false,
): Promise<Message> {
  const response = await apiClient.delete<Message>(`/chats/messages/${messageId}`, {
    forEveryone,
  });
  if (!response.data) throw new Error('Failed to delete message');
  return response.data;
}

export async function markChatRead(chatId: string): Promise<void> {
  await apiClient.post(`/chats/${chatId}/read`);
}

export async function archiveChat(chatId: string): Promise<void> {
  await apiClient.post(`/chats/${chatId}/archive`);
}

export async function unarchiveChat(chatId: string): Promise<void> {
  await apiClient.delete(`/chats/${chatId}/archive`);
}

export async function searchUsers(query: string) {
  const response = await apiClient.get<Array<{
    id: string;
    name: string;
    avatarUrl: string | null;
    apartmentNumber: string | null;
    status: string;
    society: { id: string; name: string } | null;
  }>>(`/users/search?q=${encodeURIComponent(query)}`);
  return response.data ?? [];
}

export async function blockUser(userId: string): Promise<void> {
  await apiClient.post(`/users/${userId}/block`);
}

export async function reportUser(data: {
  type: 'USER' | 'MESSAGE';
  reportedUserId?: string;
  reportedMessageId?: string;
  reason: string;
  description?: string;
}): Promise<void> {
  await apiClient.post('/users/report', data);
}
