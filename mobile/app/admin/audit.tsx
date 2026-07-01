import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState } from '@/components/ui';
import { useAuditLogs } from '@/hooks/useAdmin';

export default function AdminAuditScreen() {
  const router = useRouter();
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useAuditLogs();

  const logs = data?.pages.flatMap((p) => p.logs) ?? [];

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>
        <Text className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
          Audit log
        </Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      ) : logs.length === 0 ? (
        <EmptyState icon="document-text-outline" title="No audit entries" />
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="px-4 py-3 border-b border-border-light dark:border-border-dark">
              <Text className="font-medium text-text-primary-light dark:text-text-primary-dark">
                {item.action.replace(/_/g, ' ')}
              </Text>
              <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
                {item.user.name} · {item.entityType}
              </Text>
              <Text className="text-xs text-text-secondary-light mt-1">
                {new Date(item.createdAt).toLocaleString()}
              </Text>
            </View>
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
