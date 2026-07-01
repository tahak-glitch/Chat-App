import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ChatListItem } from '@/components/chat/ChatListItem';
import { EmptyState, ChatListSkeleton, ErrorState, SearchBar, FadeInView, AnimatedPressable } from '@/components/ui';
import { useChats, useArchiveChat } from '@/hooks/useChats';
import { useAuth } from '@/providers/AuthProvider';

export default function ChatsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const { data: chats, isLoading, error, refetch, isRefetching } = useChats(search, showArchived);
  const archiveChat = useArchiveChat();

  const handleLongPress = (chatId: string) => {
    Alert.alert('Chat options', undefined, [
      {
        text: 'Archive',
        onPress: () => archiveChat.mutate(chatId),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="px-4 py-3 border-b border-border-light dark:border-border-dark">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
            Chats
          </Text>
          <View className="flex-row gap-2">
            <AnimatedPressable
              onPress={() => setShowArchived(!showArchived)}
              className="p-2 rounded-full bg-gray-100 dark:bg-gray-800"
            >
              <Ionicons
                name={showArchived ? 'chatbubbles' : 'archive-outline'}
                size={22}
                color="#4F46E5"
              />
            </AnimatedPressable>
            <AnimatedPressable
              onPress={() => router.push('/chat/new')}
              className="p-2 rounded-full bg-primary-600"
            >
              <Ionicons name="create-outline" size={22} color="#fff" />
            </AnimatedPressable>
          </View>
        </View>

        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search chats..."
        />
      </View>

      {isLoading ? (
        <ChatListSkeleton />
      ) : error ? (
        <ErrorState message="Failed to load chats" onRetry={() => refetch()} />
      ) : !chats?.length ? (
        <EmptyState
          icon={showArchived ? 'archive-outline' : 'chatbubbles-outline'}
          title={showArchived ? 'No archived chats' : 'No conversations yet'}
          description={
            showArchived
              ? 'Archived chats will appear here'
              : 'Start a private chat with your neighbors'
          }
          actionLabel={showArchived ? undefined : 'New chat'}
          onAction={showArchived ? undefined : () => router.push('/chat/new')}
        />
      ) : (
        <FlatList
          data={chats}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#4F46E5" />
          }
          renderItem={({ item, index }) => (
            <FadeInView index={index}>
              <ChatListItem
                chat={item}
                currentUserId={user!.id}
                onPress={() => router.push(`/chat/${item.id}`)}
                onLongPress={() => handleLongPress(item.id)}
              />
            </FadeInView>
          )}
          ItemSeparatorComponent={() => (
            <View className="h-px bg-border-light dark:bg-border-dark ml-20" />
          )}
        />
      )}
    </SafeAreaView>
  );
}
