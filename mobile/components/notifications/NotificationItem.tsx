import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Notification, NotificationType } from '@/types';

const iconMap: Record<NotificationType, keyof typeof Ionicons.glyphMap> = {
  MESSAGE: 'chatbubble-outline',
  GROUP_INVITE: 'people-outline',
  GROUP_MENTION: 'at-outline',
  ANNOUNCEMENT: 'megaphone-outline',
  EVENT: 'calendar-outline',
  POLL: 'bar-chart-outline',
  LISTING_INQUIRY: 'mail-outline',
  LISTING_LIKE: 'heart-outline',
  SYSTEM: 'information-circle-outline',
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function NotificationItem({
  notification,
  onPress,
}: {
  notification: Notification;
  onPress: () => void;
}) {
  const icon = iconMap[notification.type] ?? 'notifications-outline';

  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-start px-4 py-3 border-b border-border-light dark:border-border-dark ${
        !notification.isRead ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''
      }`}
    >
      <View className="w-10 h-10 rounded-full bg-primary-50 dark:bg-primary-900/30 items-center justify-center">
        <Ionicons name={icon} size={20} color="#4F46E5" />
      </View>
      <View className="flex-1 ml-3">
        <View className="flex-row items-center justify-between">
          <Text
            className={`flex-1 text-text-primary-light dark:text-text-primary-dark ${
              !notification.isRead ? 'font-semibold' : 'font-medium'
            }`}
            numberOfLines={1}
          >
            {notification.title}
          </Text>
          <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark ml-2">
            {formatTime(notification.createdAt)}
          </Text>
        </View>
        <Text
          className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-0.5"
          numberOfLines={2}
        >
          {notification.body}
        </Text>
      </View>
      {!notification.isRead && (
        <View className="w-2 h-2 rounded-full bg-primary-600 ml-2 mt-2" />
      )}
    </Pressable>
  );
}
