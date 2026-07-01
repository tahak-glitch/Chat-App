import { View, Text, Pressable, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/providers/AuthProvider';
import { useUnreadCount } from '@/hooks/useNotifications';
import { useThemeStore } from '@/store';
import { Avatar, Card, Button } from '@/components/ui';

function ProfileRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string | null;
  onPress?: () => void;
}) {
  const content = (
    <View className="flex-row items-center py-3">
      <View className="w-9 h-9 rounded-full bg-primary-50 dark:bg-primary-900/30 items-center justify-center">
        <Ionicons name={icon} size={18} color="#4F46E5" />
      </View>
      <View className="flex-1 ml-3">
        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
          {label}
        </Text>
        <Text className="text-text-primary-light dark:text-text-primary-dark font-medium">
          {value || 'Not set'}
        </Text>
      </View>
      {onPress && <Ionicons name="chevron-forward" size={18} color="#94A3B8" />}
    </View>
  );

  if (onPress) {
    return <Pressable onPress={onPress}>{content}</Pressable>;
  }
  return content;
}

export default function ProfileScreen() {
  const { user, profile, signOut } = useAuth();
  const { theme, toggleMode } = useThemeStore();
  const router = useRouter();
  const { data: unreadCount = 0 } = useUnreadCount(!!user);

  const handleLogout = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: signOut },
    ]);
  };

  if (!user) {
    return (
      <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark items-center justify-center">
        <Text className="text-text-secondary-light">Not signed in</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <ScrollView>
        <View className="px-4 py-3 border-b border-border-light dark:border-border-dark">
          <Text className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
            Profile
          </Text>
        </View>

        <View className="items-center py-8">
          <Avatar name={user.name} imageUrl={user.avatarUrl} size="xl" showOnline isOnline />
          <Text className="text-xl font-semibold mt-4 text-text-primary-light dark:text-text-primary-dark">
            {user.name}
          </Text>
          {user.bio && (
            <Text className="text-text-secondary-light dark:text-text-secondary-dark mt-1 text-center px-8">
              {user.bio}
            </Text>
          )}
          {user.society && (
            <View className="mt-2 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30">
              <Text className="text-primary-600 text-sm font-medium">{user.society.name}</Text>
            </View>
          )}
        </View>

        <View className="px-4 gap-4">
          <Card padding="none" className="px-4">
            <ProfileRow icon="mail-outline" label="Email" value={user.email} />
            <View className="h-px bg-border-light dark:bg-border-dark" />
            <ProfileRow icon="call-outline" label="Phone" value={user.phone} />
            <View className="h-px bg-border-light dark:bg-border-dark" />
            <ProfileRow icon="home-outline" label="Apartment" value={user.apartmentNumber} />
          </Card>

          <Card padding="none" className="px-4">
            <ProfileRow
              icon="people-outline"
              label="Groups joined"
              value={String(profile?.groupsJoined ?? 0)}
            />
            <View className="h-px bg-border-light dark:bg-border-dark" />
            <ProfileRow
              icon="storefront-outline"
              label="Active listings"
              value={String(profile?.listingsCount ?? 0)}
            />
          </Card>

          <Card padding="none" className="px-4">
            {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
              <>
                <Pressable
                  onPress={() => router.push('/admin')}
                  className="flex-row items-center justify-between py-4"
                >
                  <View className="flex-row items-center">
                    <View className="w-9 h-9 rounded-full bg-primary-50 dark:bg-primary-900/30 items-center justify-center">
                      <Ionicons name="shield-outline" size={18} color="#4F46E5" />
                    </View>
                    <Text className="ml-3 font-medium text-text-primary-light dark:text-text-primary-dark">
                      Admin panel
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                </Pressable>
                <View className="h-px bg-border-light dark:bg-border-dark" />
              </>
            )}
            <Pressable
              onPress={() => router.push('/notifications')}
              className="flex-row items-center justify-between py-4"
            >
              <View className="flex-row items-center">
                <View className="w-9 h-9 rounded-full bg-primary-50 dark:bg-primary-900/30 items-center justify-center">
                  <Ionicons name="notifications-outline" size={18} color="#4F46E5" />
                </View>
                <Text className="ml-3 font-medium text-text-primary-light dark:text-text-primary-dark">
                  Notifications
                </Text>
              </View>
              <View className="flex-row items-center">
                {unreadCount > 0 && (
                  <View className="bg-primary-600 rounded-full min-w-[20px] h-5 px-1.5 items-center justify-center mr-2">
                    <Text className="text-white text-xs font-bold">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </Text>
                  </View>
                )}
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </View>
            </Pressable>
            <View className="h-px bg-border-light dark:bg-border-dark" />
            <Pressable onPress={toggleMode} className="flex-row items-center justify-between py-4">
              <View className="flex-row items-center">
                <View className="w-9 h-9 rounded-full bg-primary-50 dark:bg-primary-900/30 items-center justify-center">
                  <Ionicons name="moon-outline" size={18} color="#4F46E5" />
                </View>
                <Text className="ml-3 font-medium text-text-primary-light dark:text-text-primary-dark">
                  Dark mode
                </Text>
              </View>
              <Text className="text-primary-600">{theme.mode === 'dark' ? 'On' : 'Off'}</Text>
            </Pressable>
          </Card>

          <Button title="Sign out" variant="outline" onPress={handleLogout} fullWidth />
        </View>

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
