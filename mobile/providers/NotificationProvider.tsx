import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from './AuthProvider';
import { getSocket } from '@/services/socket';
import {
  registerForPushNotifications,
  addNotificationReceivedListener,
  addNotificationResponseListener,
  setBadgeCount,
} from '@/services/push';
import { useUnreadCount } from '@/hooks/useNotifications';
import type { Notification } from '@/types';

function navigateFromNotification(
  router: ReturnType<typeof useRouter>,
  data: Notification['data'],
) {
  if (!data) return;

  if (data.chatId) {
    router.push(`/chat/${data.chatId}`);
  } else if (data.listingId) {
    router.push(`/listing/${data.listingId}`);
  } else if (data.groupId) {
    router.push(`/group/${data.groupId}`);
  }
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: unreadCount = 0 } = useUnreadCount(isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) return;

    registerForPushNotifications().catch(console.error);
  }, [isAuthenticated]);

  useEffect(() => {
    setBadgeCount(unreadCount).catch(console.error);
  }, [unreadCount]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const socket = getSocket();
    if (!socket) return;

    const onNew = () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    };

    socket.on('notification:new', onNew);
    return () => {
      socket.off('notification:new', onNew);
    };
  }, [isAuthenticated, queryClient]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const receivedSub = addNotificationReceivedListener(() => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    });

    const responseSub = addNotificationResponseListener((response) => {
      const data = response.notification.request.content.data as Notification['data'];
      navigateFromNotification(router, data);
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, [isAuthenticated, queryClient, router]);

  return children;
}
