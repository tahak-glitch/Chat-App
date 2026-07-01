import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, EmptyState } from '@/components/ui';
import { useAdminUsers, useUpdateAdminUser } from '@/hooks/useAdmin';
import { useDebounce } from '@/hooks/useTheme';
import type { AdminUser } from '@/types';

function UserRow({
  user,
  onAction,
}: {
  user: AdminUser;
  onAction: (action: 'moderator' | 'user' | 'suspend' | 'unsuspend') => void;
}) {
  return (
    <Pressable
      onPress={() =>
        Alert.alert(user.name, undefined, [
          { text: 'Cancel', style: 'cancel' },
          ...(user.role !== 'MODERATOR'
            ? [{ text: 'Make moderator', onPress: () => onAction('moderator') }]
            : [{ text: 'Remove moderator', onPress: () => onAction('user') }]),
          user.isSuspended
            ? { text: 'Unsuspend', onPress: () => onAction('unsuspend') }
            : { text: 'Suspend', style: 'destructive' as const, onPress: () => onAction('suspend') },
        ])
      }
      className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark"
    >
      <Avatar name={user.name} imageUrl={user.avatarUrl} size="md" />
      <View className="flex-1 ml-3">
        <Text className="font-medium text-text-primary-light dark:text-text-primary-dark">
          {user.name}
          {user.isSuspended ? ' (suspended)' : ''}
        </Text>
        <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
          {user.apartmentNumber ?? user.email ?? user.role}
        </Text>
      </View>
      <Text className="text-xs text-primary-600 font-medium">{user.role}</Text>
    </Pressable>
  );
}

export default function AdminUsersScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useAdminUsers({
    search: debouncedSearch || undefined,
  });
  const updateUser = useUpdateAdminUser();

  const users = data?.pages.flatMap((p) => p.users) ?? [];

  const handleAction = (
    user: AdminUser,
    action: 'moderator' | 'user' | 'suspend' | 'unsuspend',
  ) => {
    const payload =
      action === 'moderator'
        ? { role: 'MODERATOR' as const }
        : action === 'user'
          ? { role: 'USER' as const }
          : action === 'suspend'
            ? { suspend: true }
            : { suspend: false };

    updateUser.mutate({ userId: user.id, ...payload });
  };

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>
        <Text className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
          Users
        </Text>
      </View>

      <View className="px-4 py-2">
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name, email, apartment..."
          placeholderTextColor="#94A3B8"
          className="bg-white dark:bg-gray-900 border border-border-light dark:border-border-dark rounded-xl px-4 py-3 text-text-primary-light dark:text-text-primary-dark"
        />
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      ) : users.length === 0 ? (
        <EmptyState icon="people-outline" title="No users found" />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <UserRow user={item} onAction={(action) => handleAction(item, action)} />
          )}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.3}
        />
      )}
    </SafeAreaView>
  );
}
