import { View, Text, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '@/components/ui/Avatar';
import { blockUser, reportUser } from '@/services/chat';
import type { Chat } from '@/types';

interface ChatHeaderProps {
  chat: Chat;
  currentUserId: string;
}

export function ChatHeader({ chat, currentUserId }: ChatHeaderProps) {
  const router = useRouter();
  const other = chat.participants.find((p) => p.userId !== currentUserId);
  const otherUser = other?.user;
  const isOnline = (otherUser as { isOnline?: boolean })?.isOnline ?? otherUser?.status === 'ONLINE';

  const handleMenu = () => {
    if (!otherUser) return;

    Alert.alert(otherUser.name, undefined, [
      {
        text: 'Block user',
        style: 'destructive',
        onPress: async () => {
          await blockUser(otherUser.id);
          router.back();
        },
      },
      {
        text: 'Report user',
        onPress: async () => {
          await reportUser({
            type: 'USER',
            reportedUserId: otherUser.id,
            reason: 'Inappropriate behavior',
          });
          Alert.alert('Report submitted', 'Thank you for your report.');
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <SafeAreaView edges={['top']} className="bg-surface-light dark:bg-surface-dark border-b border-border-light dark:border-border-dark">
      <View className="flex-row items-center px-2 py-2">
        <Pressable onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>

        <Avatar
          name={otherUser?.name ?? 'User'}
          imageUrl={otherUser?.avatarUrl}
          size="md"
          showOnline
          isOnline={isOnline}
        />

        <View className="flex-1 ml-3">
          <Text className="font-semibold text-text-primary-light dark:text-text-primary-dark text-base">
            {otherUser?.name ?? 'Chat'}
          </Text>
          <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
            {isOnline ? 'Online' : 'Offline'}
            {otherUser?.apartmentNumber ? ` · ${otherUser.apartmentNumber}` : ''}
          </Text>
        </View>

        <Pressable onPress={handleMenu} className="p-2">
          <Ionicons name="ellipsis-vertical" size={22} color="#64748B" />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
