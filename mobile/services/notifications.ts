import { apiClient } from './api';
import type { Notification, NotificationSettings } from '@/types';

export interface ListNotificationsParams {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}

export async function fetchNotifications(params: ListNotificationsParams = {}) {
  const search = new URLSearchParams();
  if (params.page) search.set('page', String(params.page));
  if (params.limit) search.set('limit', String(params.limit));
  if (params.unreadOnly) search.set('unreadOnly', 'true');

  const qs = search.toString();
  const res = await apiClient.get<Notification[]>(
    `/notifications${qs ? `?${qs}` : ''}`,
  );
  return {
    notifications: res.data ?? [],
    page: res.meta?.page ?? 1,
    limit: res.meta?.limit ?? 20,
    total: res.meta?.total ?? 0,
    hasMore: res.meta?.hasMore ?? false,
  };
}

export async function fetchUnreadCount(): Promise<number> {
  const res = await apiClient.get<{ count: number }>('/notifications/unread-count');
  return res.data?.count ?? 0;
}

export async function markNotificationRead(id: string): Promise<Notification> {
  const res = await apiClient.patch<Notification>(`/notifications/${id}/read`);
  return res.data!;
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiClient.post('/notifications/read-all');
}

export async function deleteNotification(id: string): Promise<void> {
  await apiClient.delete(`/notifications/${id}`);
}

export async function fetchNotificationSettings(): Promise<NotificationSettings> {
  const res = await apiClient.get<NotificationSettings>('/notifications/settings');
  return res.data!;
}

export async function updateNotificationSettings(
  settings: Partial<NotificationSettings>,
): Promise<NotificationSettings> {
  const res = await apiClient.patch<NotificationSettings>(
    '/notifications/settings',
    settings,
  );
  return res.data!;
}

export async function registerPushToken(token: string): Promise<void> {
  await apiClient.post('/notifications/register-token', { token });
}
