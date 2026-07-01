import { View, Text, Switch, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  useNotificationSettings,
  useUpdateNotificationSettings,
} from '@/hooks/useNotifications';
import { Card } from '@/components/ui';
import type { NotificationSettings } from '@/types';

function SettingRow({
  label,
  description,
  value,
  onValueChange,
}: {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  return (
    <View className="flex-row items-center justify-between py-3">
      <View className="flex-1 mr-4">
        <Text className="font-medium text-text-primary-light dark:text-text-primary-dark">
          {label}
        </Text>
        {description && (
          <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
            {description}
          </Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#CBD5E1', true: '#818CF8' }}
        thumbColor={value ? '#4F46E5' : '#F1F5F9'}
      />
    </View>
  );
}

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const { data: settings, isLoading } = useNotificationSettings();
  const updateSettings = useUpdateNotificationSettings();

  const toggle = (key: keyof NotificationSettings) => (value: boolean) => {
    updateSettings.mutate({ [key]: value });
  };

  if (isLoading || !settings) {
    return (
      <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark items-center justify-center">
        <ActivityIndicator size="large" color="#4F46E5" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>
        <Text className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
          Notification settings
        </Text>
      </View>

      <ScrollView className="px-4 py-4">
        <Card>
          <SettingRow
            label="Push notifications"
            description="Receive alerts when the app is in the background"
            value={settings.pushEnabled}
            onValueChange={toggle('pushEnabled')}
          />
        </Card>

        <Text className="text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wide mt-6 mb-2 px-1">
          Categories
        </Text>

        <Card>
          <SettingRow
            label="Messages"
            description="Direct and group chat messages"
            value={settings.messagesEnabled}
            onValueChange={toggle('messagesEnabled')}
          />
          <View className="h-px bg-border-light dark:bg-border-dark" />
          <SettingRow
            label="Groups"
            description="Polls, events, and group activity"
            value={settings.groupsEnabled}
            onValueChange={toggle('groupsEnabled')}
          />
          <View className="h-px bg-border-light dark:bg-border-dark" />
          <SettingRow
            label="Announcements"
            description="Society and group announcements"
            value={settings.announcementsEnabled}
            onValueChange={toggle('announcementsEnabled')}
          />
          <View className="h-px bg-border-light dark:bg-border-dark" />
          <SettingRow
            label="Marketplace"
            description="Listing likes and buyer inquiries"
            value={settings.marketplaceEnabled}
            onValueChange={toggle('marketplaceEnabled')}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
