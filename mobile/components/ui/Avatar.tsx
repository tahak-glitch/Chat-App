import { View, Text, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getInitials } from '@/utils/format';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

const sizeMap: Record<AvatarSize, { container: string; text: string; dimension: number }> = {
  sm: { container: 'w-8 h-8', text: 'text-xs', dimension: 32 },
  md: { container: 'w-10 h-10', text: 'text-sm', dimension: 40 },
  lg: { container: 'w-14 h-14', text: 'text-lg', dimension: 56 },
  xl: { container: 'w-20 h-20', text: 'text-2xl', dimension: 80 },
};

interface AvatarProps {
  name: string;
  imageUrl?: string | null;
  size?: AvatarSize;
  showOnline?: boolean;
  isOnline?: boolean;
}

export function Avatar({
  name,
  imageUrl,
  size = 'md',
  showOnline = false,
  isOnline = false,
}: AvatarProps) {
  const { container, text, dimension } = sizeMap[size];

  return (
    <View className="relative">
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          className={`${container} rounded-full`}
          style={{ width: dimension, height: dimension }}
        />
      ) : (
        <View
          className={`${container} rounded-full bg-primary-100 items-center justify-center`}
          style={{ width: dimension, height: dimension }}
        >
          <Text className={`${text} font-semibold text-primary-700`}>
            {getInitials(name)}
          </Text>
        </View>
      )}
      {showOnline && (
        <View
          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
            isOnline ? 'bg-success' : 'bg-gray-400'
          }`}
        />
      )}
    </View>
  );
}

interface AvatarGroupProps {
  names: string[];
  max?: number;
}

export function AvatarGroup({ names, max = 3 }: AvatarGroupProps) {
  const visible = names.slice(0, max);
  const remaining = names.length - max;

  return (
    <View className="flex-row">
      {visible.map((name, index) => (
        <View key={name} style={{ marginLeft: index > 0 ? -8 : 0 }} className="z-10">
          <Avatar name={name} size="sm" />
        </View>
      ))}
      {remaining > 0 && (
        <View
          className="w-8 h-8 rounded-full bg-gray-200 items-center justify-center -ml-2"
          style={{ marginLeft: -8 }}
        >
          <Text className="text-xs font-medium text-gray-600">+{remaining}</Text>
        </View>
      )}
    </View>
  );
}
