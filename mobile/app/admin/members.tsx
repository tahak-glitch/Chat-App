import { View, Text, FlatList, Pressable, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, EmptyState } from '@/components/ui';
import { usePendingMembers, useApproveMember, useRejectMember } from '@/hooks/useAdmin';
import { haptics } from '@/utils/haptics';

export default function AdminMembersScreen() {
  const router = useRouter();
  const { data: members, isLoading, refetch, isRefetching } = usePendingMembers();
  const approve = useApproveMember();
  const reject = useRejectMember();

  const handleApprove = (memberId: string, name: string) => {
    Alert.alert('Approve member', `Approve ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Approve', onPress: () => { haptics.success(); approve.mutate(memberId); } },
    ]);
  };

  const handleReject = (memberId: string, name: string) => {
    Alert.alert('Reject member', `Reject ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: () => { haptics.warning(); reject.mutate(memberId); },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>
        <Text className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
          Pending members
        </Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      ) : !members?.length ? (
        <EmptyState icon="checkmark-circle-outline" title="No pending approvals" />
      ) : (
        <FlatList
          data={members}
          keyExtractor={(item) => item.id}
          refreshing={isRefetching}
          onRefresh={refetch}
          renderItem={({ item }) => (
            <View className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark">
              <Avatar name={item.user.name} imageUrl={item.user.avatarUrl} size="md" />
              <View className="flex-1 ml-3">
                <Text className="font-medium text-text-primary-light dark:text-text-primary-dark">
                  {item.user.name}
                </Text>
                <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                  {item.user.email ?? item.society.name}
                </Text>
              </View>
              <Pressable
                onPress={() => handleReject(item.id, item.user.name)}
                className="p-2 mr-1"
              >
                <Ionicons name="close-circle-outline" size={28} color="#EF4444" />
              </Pressable>
              <Pressable
                onPress={() => handleApprove(item.id, item.user.name)}
                className="p-2"
              >
                <Ionicons name="checkmark-circle-outline" size={28} color="#10B981" />
              </Pressable>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
