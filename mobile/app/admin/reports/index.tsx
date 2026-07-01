import { View, Text, FlatList, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ReportCard } from '@/components/admin/ReportCard';
import { EmptyState } from '@/components/ui';
import { useAdminReports } from '@/hooks/useAdmin';

export default function AdminReportsScreen() {
  const router = useRouter();
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isRefetching } =
    useAdminReports({ status: 'PENDING' });

  const reports = data?.pages.flatMap((p) => p.reports) ?? [];

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>
        <Text className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
          Reports
        </Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      ) : reports.length === 0 ? (
        <EmptyState icon="checkmark-circle-outline" title="No pending reports" />
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ReportCard
              report={item}
              onPress={() => router.push(`/admin/reports/${item.id}`)}
            />
          )}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#4F46E5" />
          }
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.3}
        />
      )}
    </SafeAreaView>
  );
}
