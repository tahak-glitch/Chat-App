import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function StatCard({
  icon,
  label,
  value,
  color = '#4F46E5',
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <View className="flex-1 min-w-[45%] bg-white dark:bg-gray-900 rounded-xl p-4 border border-border-light dark:border-border-dark">
      <View
        className="w-10 h-10 rounded-full items-center justify-center mb-2"
        style={{ backgroundColor: `${color}20` }}
      >
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
        {value}
      </Text>
      <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
        {label}
      </Text>
    </View>
  );
}
