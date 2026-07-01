import { Tabs } from 'expo-router';
import { useThemeStore } from '@/store';
import { useTabBadges } from '@/hooks/useTabBadges';
import { TabBarIcon } from '@/components/ui/TabBarIcon';
import { haptics } from '@/utils/haptics';

export default function TabLayout() {
  const { theme } = useThemeStore();
  const badges = useTabBadges();

  return (
    <Tabs
      screenListeners={{
        tabPress: () => haptics.selection(),
      }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarStyle: {
          backgroundColor: theme.colors.tabBar,
          borderTopColor: theme.colors.border,
          paddingTop: 4,
          height: 56,
        },
      }}
    >
      <Tabs.Screen
        name="chats"
        options={{
          title: 'Chats',
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="chatbubbles" color={color} size={size} badge={badges.chats} />
          ),
        }}
      />
      <Tabs.Screen
        name="groups"
        options={{
          title: 'Groups',
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="people" color={color} size={size} badge={badges.groups} />
          ),
        }}
      />
      <Tabs.Screen
        name="marketplace"
        options={{
          title: 'Market',
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="storefront" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="person" color={color} size={size} badge={badges.profile} />
          ),
        }}
      />
    </Tabs>
  );
}
