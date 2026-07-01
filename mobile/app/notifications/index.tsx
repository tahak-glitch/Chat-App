import { useCallback } from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from '@/hooks/useNotifications';
import { NotificationItem } from '@/components/notifications/NotificationItem';
import { EmptyState, NotificationListSkeleton, FadeInView } from '@/components/ui';
import { haptics } from '@/utils/haptics';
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

export default function NotificationsScreen() {
  const router = useRouter();
  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage, refetch, isRefetching } =
    useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const notifications = data?.pages.flatMap((p) => p.notifications) ?? [];

  const handlePress = useCallback(
    (notification: Notification) => {
      haptics.selection();
      if (!notification.isRead) {
        markRead.mutate(notification.id);
      }
      navigateFromNotification(router, notification.data);
    },
    [markRead, router],
  );

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-border-light dark:border-border-dark">
        <View className="flex-row items-center">
          <Pressable onPress={() => router.back()} className="mr-3 p-1">
            <Ionicons name="arrow-back" size={24} color="#4F46E5" />
          </Pressable>
          <Text className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
            Notifications
          </Text>
        </View>
        <View className="flex-row items-center gap-3">
          {notifications.some((n) => !n.isRead) && (
            <Pressable onPress={() => markAllRead.mutate()}>
              <Text className="text-primary-600 text-sm font-medium">Mark all read</Text>
            </Pressable>
          )}
          <Pressable onPress={() => router.push('/notifications/settings')}>
            <Ionicons name="settings-outline" size={22} color="#4F46E5" />
          </Pressable>
        </View>
      </View>

      {isLoading ? (
        <NotificationListSkeleton />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon="notifications-outline"
          title="No notifications"
          description="You're all caught up! New activity will appear here."
        />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <FadeInView index={index}>
              <NotificationItem notification={item} onPress={() => handlePress(item)} />
            </FadeInView>
          )}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#4F46E5" />
          }
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.3}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator className="py-4" color="#4F46E5" />
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}
