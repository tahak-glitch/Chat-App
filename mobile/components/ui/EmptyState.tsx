import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = 'folder-open-outline',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-12">
      <View className="w-20 h-20 rounded-full bg-primary-50 dark:bg-primary-900/30 items-center justify-center mb-4">
        <Ionicons name={icon} size={40} color="#6366F1" />
      </View>
      <Text className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark text-center">
        {title}
      </Text>
      {description && (
        <Text className="text-text-secondary-light dark:text-text-secondary-dark text-center mt-2 leading-5">
          {description}
        </Text>
      )}
      {actionLabel && onAction && (
        <View className="mt-6">
          <Button title={actionLabel} onPress={onAction} />
        </View>
      )}
    </View>
  );
}
