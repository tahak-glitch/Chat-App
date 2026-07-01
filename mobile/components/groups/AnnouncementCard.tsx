import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/ui/Card';
import { formatRelativeTime } from '@/utils/format';
import type { Announcement } from '@/types';

interface AnnouncementCardProps {
  announcement: Announcement;
}

export function AnnouncementCard({ announcement }: AnnouncementCardProps) {
  return (
    <Card className="mb-3">
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-row items-center flex-1">
          {announcement.isPinned && (
            <Ionicons name="pin" size={14} color="#4F46E5" style={{ marginRight: 6 }} />
          )}
          <Text className="font-semibold text-base text-text-primary-light dark:text-text-primary-dark flex-1">
            {announcement.title}
          </Text>
        </View>
        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
          {formatRelativeTime(announcement.createdAt)}
        </Text>
      </View>
      <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark leading-5">
        {announcement.content}
      </Text>
      {announcement.createdBy && (
        <Text className="text-xs text-text-secondary-light mt-2">
          — {announcement.createdBy.name}
        </Text>
      )}
    </Card>
  );
}
