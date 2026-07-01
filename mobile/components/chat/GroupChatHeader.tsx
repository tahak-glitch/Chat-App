import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { Chat } from '@/types';

interface GroupChatHeaderProps {
  chat: Chat;
}

export function GroupChatHeader({ chat }: GroupChatHeaderProps) {
  const router = useRouter();
  const memberCount = chat.participants.length;

  return (
    <SafeAreaView edges={['top']} className="bg-surface-light dark:bg-surface-dark border-b border-border-light dark:border-border-dark">
      <View className="flex-row items-center px-2 py-2">
        <Pressable onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>
        <View className="flex-1 ml-2">
          <Text className="font-semibold text-text-primary-light dark:text-text-primary-dark text-base">
            Group chat
          </Text>
          <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
            {memberCount} participants
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
