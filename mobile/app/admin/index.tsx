import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatCard } from '@/components/admin/StatCard';
import { StatGridSkeleton } from '@/components/ui';
import { useAdminDashboard } from '@/hooks/useAdmin';
import { useAuth } from '@/providers/AuthProvider';

function MenuRow({
  icon,
  label,
  badge,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  badge?: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center justify-between py-4 border-b border-border-light dark:border-border-dark"
    >
      <View className="flex-row items-center">
        <View className="w-9 h-9 rounded-full bg-primary-50 dark:bg-primary-900/30 items-center justify-center">
          <Ionicons name={icon} size={18} color="#4F46E5" />
        </View>
        <Text className="ml-3 font-medium text-text-primary-light dark:text-text-primary-dark">
          {label}
        </Text>
      </View>
      <View className="flex-row items-center">
        {badge !== undefined && badge > 0 && (
          <View className="bg-red-500 rounded-full min-w-[20px] h-5 px-1.5 items-center justify-center mr-2">
            <Text className="text-white text-xs font-bold">{badge}</Text>
          </View>
        )}
        <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
      </View>
    </Pressable>
  );
}

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: stats, isLoading } = useAdminDashboard();

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>
        <View>
          <Text className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
            Admin Panel
          </Text>
          <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
            {isSuperAdmin ? 'Platform' : user?.society?.name ?? 'Society'} admin
          </Text>
        </View>
      </View>

      {isLoading || !stats ? (
        <StatGridSkeleton />
      ) : (
        <ScrollView className="flex-1">
          <View className="flex-row flex-wrap gap-3 p-4">
            <StatCard icon="people-outline" label="Users" value={stats.totalUsers} />
            <StatCard
              icon="flag-outline"
              label="Pending reports"
              value={stats.pendingReports}
              color="#EF4444"
            />
            <StatCard
              icon="person-add-outline"
              label="Pending members"
              value={stats.pendingMembers}
              color="#F59E0B"
            />
            <StatCard
              icon="storefront-outline"
              label="Active listings"
              value={stats.activeListings}
              color="#10B981"
            />
          </View>

          <View className="px-4 pb-8">
            <Text className="text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wide mb-2">
              Management
            </Text>
            <View className="bg-white dark:bg-gray-900 rounded-xl px-4 border border-border-light dark:border-border-dark">
              <MenuRow
                icon="flag-outline"
                label="Review reports"
                badge={stats.pendingReports}
                onPress={() => router.push('/admin/reports')}
              />
              <MenuRow
                icon="person-add-outline"
                label="Approve members"
                badge={stats.pendingMembers}
                onPress={() => router.push('/admin/members')}
              />
              <MenuRow
                icon="people-outline"
                label="Manage users"
                onPress={() => router.push('/admin/users')}
              />
              <MenuRow
                icon="document-text-outline"
                label="Audit log"
                onPress={() => router.push('/admin/audit')}
              />
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
