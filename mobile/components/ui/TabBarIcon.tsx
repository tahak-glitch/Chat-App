import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TabBarIconProps {
  name: keyof typeof Ionicons.glyphMap;
  color: string;
  size: number;
  badge?: number;
}

export function TabBarIcon({ name, color, size, badge }: TabBarIconProps) {
  return (
    <View className="relative">
      <Ionicons name={name} size={size} color={color} />
      {badge !== undefined && badge > 0 && (
        <View className="absolute -top-1.5 -right-2.5 bg-error rounded-full min-w-[18px] h-[18px] px-1 items-center justify-center border-2 border-white dark:border-gray-900">
          <Text className="text-white text-[10px] font-bold leading-none">
            {badge > 99 ? '99+' : badge}
          </Text>
        </View>
      )}
    </View>
  );
}
