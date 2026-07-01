import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/ui/Avatar';
import { formatRelativeTime, truncate } from '@/utils/format';
import type { Chat } from '@/types';

interface ChatListItemProps {
  chat: Chat;
  currentUserId: string;
  onPress: () => void;
  onLongPress?: () => void;
}

export function ChatListItem({ chat, currentUserId, onPress, onLongPress }: ChatListItemProps) {
  const other = chat.participants.find((p) => p.userId !== currentUserId);
  const otherUser = other?.user;
  const lastMessage = chat.lastMessage;

  const preview = (() => {
    if (!lastMessage) return 'No messages yet';
    if (lastMessage.isDeleted || lastMessage.deletedForEveryone) return 'Message deleted';
    if (lastMessage.type === 'IMAGE') return '📷 Photo';
    if (lastMessage.type === 'VIDEO') return '🎥 Video';
    if (lastMessage.type === 'DOCUMENT') return '📄 Document';
    if (lastMessage.type === 'VOICE') return '🎤 Voice message';
    return truncate(lastMessage.content ?? '', 50);
  })();

  const isOnline = (otherUser as { isOnline?: boolean })?.isOnline ?? otherUser?.status === 'ONLINE';

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      className="flex-row items-center px-4 py-3 active:bg-gray-50 dark:active:bg-gray-800"
    >
      <Avatar
        name={otherUser?.name ?? 'User'}
        imageUrl={otherUser?.avatarUrl}
        size="lg"
        showOnline
        isOnline={isOnline}
      />
      <View className="flex-1 ml-3">
        <View className="flex-row justify-between items-center">
          <Text className="font-semibold text-text-primary-light dark:text-text-primary-dark text-base">
            {otherUser?.name ?? 'Unknown'}
          </Text>
          {lastMessage && (
            <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
              {formatRelativeTime(lastMessage.createdAt)}
            </Text>
          )}
        </View>
        <View className="flex-row justify-between items-center mt-0.5">
          <Text
            className="text-sm text-text-secondary-light dark:text-text-secondary-dark flex-1 mr-2"
            numberOfLines={1}
          >
            {lastMessage?.senderId === currentUserId ? `You: ${preview}` : preview}
          </Text>
          {(chat.unreadCount ?? 0) > 0 && (
            <View className="bg-primary-600 rounded-full min-w-[20px] h-5 items-center justify-center px-1.5">
              <Text className="text-white text-xs font-bold">{chat.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}
