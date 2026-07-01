import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getGroupIcon } from '@/services/groups';
import { AnimatedPressable } from '@/components/ui';
import type { Group } from '@/types';

interface GroupCardProps {
  group: Group;
  onPress: () => void;
}

export function GroupCard({ group, onPress }: GroupCardProps) {
  const iconName = getGroupIcon(group.type) as keyof typeof Ionicons.glyphMap;

  return (
    <AnimatedPressable
      onPress={onPress}
      className="flex-row items-center px-4 py-3.5"
    >
      <View className="w-12 h-12 rounded-full bg-primary-50 dark:bg-primary-900/30 items-center justify-center">
        <Ionicons name={iconName} size={24} color="#4F46E5" />
      </View>
      <View className="flex-1 ml-3">
        <View className="flex-row items-center gap-2">
          <Text className="font-semibold text-base text-text-primary-light dark:text-text-primary-dark">
            {group.name}
          </Text>
          {group.isMuted && (
            <Ionicons name="notifications-off-outline" size={14} color="#94A3B8" />
          )}
        </View>
        <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
          {group.memberCount ?? 0} members
          {group.myRole && group.myRole !== 'MEMBER' ? ` · ${group.myRole.toLowerCase()}` : ''}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
    </AnimatedPressable>
  );
}
