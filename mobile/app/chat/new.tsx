import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui';
import { searchUsers } from '@/services/chat';
import { useCreateDirectChat } from '@/hooks/useChats';
import { useDebounce } from '@/hooks/useTheme';

export default function NewChatScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const createChat = useCreateDirectChat();

  const { data: users, isLoading } = useQuery({
    queryKey: ['users', 'search', debouncedQuery],
    queryFn: () => searchUsers(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
  });

  const handleSelectUser = async (userId: string) => {
    const chat = await createChat.mutateAsync(userId);
    router.replace(`/chat/${chat.id}`);
  };

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      <View className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark">
        <Pressable onPress={() => router.back()} className="p-1 mr-2">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>
        <Text className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
          New chat
        </Text>
      </View>

      <View className="px-4 py-3">
        <View className="flex-row items-center bg-gray-100 dark:bg-gray-800 rounded-input px-3">
          <Ionicons name="search" size={18} color="#94A3B8" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search neighbors by name..."
            placeholderTextColor="#94A3B8"
            autoFocus
            className="flex-1 py-2.5 px-2 text-text-primary-light dark:text-text-primary-dark"
          />
        </View>
      </View>

      {query.length < 2 ? (
        <EmptyState
          icon="search-outline"
          title="Search for neighbors"
          description="Enter at least 2 characters to search"
        />
      ) : isLoading ? (
        <ActivityIndicator className="mt-8" color="#4F46E5" />
      ) : !users?.length ? (
        <EmptyState icon="person-outline" title="No users found" />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => handleSelectUser(item.id)}
              disabled={createChat.isPending}
              className="flex-row items-center px-4 py-3 active:bg-gray-50 dark:active:bg-gray-800"
            >
              <Avatar name={item.name} imageUrl={item.avatarUrl} size="md" />
              <View className="flex-1 ml-3">
                <Text className="font-semibold text-text-primary-light dark:text-text-primary-dark">
                  {item.name}
                </Text>
                <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                  {[item.apartmentNumber, item.society?.name].filter(Boolean).join(' · ')}
                </Text>
              </View>
              <Ionicons name="chatbubble-outline" size={20} color="#4F46E5" />
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}
