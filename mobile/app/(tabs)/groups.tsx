import { View, Text, FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GroupCard } from '@/components/groups/GroupCard';
import { EmptyState, ErrorState, GroupListSkeleton, FadeInView, AnimatedPressable } from '@/components/ui';
import { useGroups } from '@/hooks/useGroups';
import { useAuth } from '@/providers/AuthProvider';

export default function GroupsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: groups, isLoading, error, refetch, isRefetching } = useGroups();

  if (!user?.societyId) {
    return (
      <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
        <View className="px-4 py-3 border-b border-border-light dark:border-border-dark">
          <Text className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
            Society Groups
          </Text>
        </View>
        <EmptyState
          icon="home-outline"
          title="Join your society"
          description="Complete your profile with a society to access community groups"
          actionLabel="Complete profile"
          onAction={() => router.push('/(auth)/complete-profile')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="px-4 py-3 border-b border-border-light dark:border-border-dark">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
              Society Groups
            </Text>
            {user.society && (
              <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
                {user.society.name}
              </Text>
            )}
          </View>
          <AnimatedPressable
            onPress={() => router.push('/group/join')}
            className="p-2 rounded-full bg-gray-100 dark:bg-gray-800"
          >
            <Ionicons name="qr-code-outline" size={22} color="#4F46E5" />
          </AnimatedPressable>
        </View>
      </View>

      {isLoading ? (
        <GroupListSkeleton />
      ) : error ? (
        <ErrorState message="Failed to load groups" onRetry={() => refetch()} />
      ) : !groups?.length ? (
        <EmptyState
          icon="people-outline"
          title="No groups yet"
          description="Groups will appear once your society is set up"
        />
      ) : (
        <FlatList
          data={groups}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#4F46E5" />
          }
          renderItem={({ item, index }) => (
            <FadeInView index={index}>
              <GroupCard group={item} onPress={() => router.push(`/group/${item.id}`)} />
            </FadeInView>
          )}
          ItemSeparatorComponent={() => (
            <View className="h-px bg-border-light dark:bg-border-dark ml-16" />
          )}
        />
      )}
    </SafeAreaView>
  );
}
