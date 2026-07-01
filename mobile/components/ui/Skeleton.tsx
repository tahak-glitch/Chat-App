import { useEffect } from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  rounded?: 'sm' | 'md' | 'lg' | 'full';
  className?: string;
  style?: ViewStyle;
}

const roundedMap = {
  sm: 'rounded',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
};

export function Skeleton({
  width = '100%',
  height = 16,
  rounded = 'md',
  className,
  style,
}: SkeletonProps) {
  const opacity = useSharedValue(0.35);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.75, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.35, { duration: 700, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View
      className={`bg-gray-200 dark:bg-gray-700 overflow-hidden ${roundedMap[rounded]} ${className ?? ''}`}
      style={[{ width: width as number, height }, style]}
    >
      <Animated.View
        className={`flex-1 bg-gray-100 dark:bg-gray-600 ${roundedMap[rounded]}`}
        style={animatedStyle}
      />
    </View>
  );
}

export function ChatListSkeleton() {
  return (
    <View className="px-4 py-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <View key={i} className="flex-row items-center py-3">
          <Skeleton width={48} height={48} rounded="full" />
          <View className="flex-1 ml-3">
            <Skeleton width="60%" height={14} className="mb-2" />
            <Skeleton width="80%" height={12} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function GroupListSkeleton() {
  return (
    <View className="px-4 py-2">
      {Array.from({ length: 7 }).map((_, i) => (
        <View key={i} className="flex-row items-center py-3.5">
          <Skeleton width={48} height={48} rounded="full" />
          <View className="flex-1 ml-3">
            <Skeleton width="50%" height={14} className="mb-2" />
            <Skeleton width="35%" height={12} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function ListingGridSkeleton() {
  return (
    <View className="flex-row flex-wrap px-2 pt-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <View key={i} style={{ width: '50%' }} className="p-1.5">
          <Skeleton height={144} rounded="lg" className="mb-2" />
          <Skeleton width="80%" height={14} className="mb-2" />
          <Skeleton width="45%" height={12} />
        </View>
      ))}
    </View>
  );
}

export function ListingCardSkeleton() {
  return (
    <View className="m-2">
      <Skeleton height={160} rounded="lg" className="mb-2" />
      <Skeleton width="70%" height={14} className="mb-2" />
      <Skeleton width="40%" height={12} />
    </View>
  );
}

export function NotificationListSkeleton() {
  return (
    <View>
      {Array.from({ length: 8 }).map((_, i) => (
        <View key={i} className="flex-row items-start px-4 py-3">
          <Skeleton width={40} height={40} rounded="full" />
          <View className="flex-1 ml-3">
            <Skeleton width="55%" height={14} className="mb-2" />
            <Skeleton width="90%" height={12} className="mb-1" />
            <Skeleton width="70%" height={12} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function ChatScreenSkeleton() {
  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark">
      <View className="px-4 py-3 border-b border-border-light dark:border-border-dark flex-row items-center">
        <Skeleton width={40} height={40} rounded="full" />
        <View className="ml-3 flex-1">
          <Skeleton width="40%" height={16} className="mb-2" />
          <Skeleton width="25%" height={12} />
        </View>
      </View>
      <View className="flex-1 px-4 py-4 justify-end gap-3">
        <View className="self-start w-2/3">
          <Skeleton height={48} rounded="lg" />
        </View>
        <View className="self-end w-1/2">
          <Skeleton height={40} rounded="lg" />
        </View>
        <View className="self-start w-3/5">
          <Skeleton height={56} rounded="lg" />
        </View>
        <View className="self-end w-2/3">
          <Skeleton height={44} rounded="lg" />
        </View>
      </View>
      <View className="px-4 py-3 border-t border-border-light dark:border-border-dark">
        <Skeleton height={44} rounded="lg" />
      </View>
    </View>
  );
}

export function ListingDetailSkeleton() {
  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark">
      <Skeleton height={280} rounded="sm" />
      <View className="p-4 gap-3">
        <Skeleton width="75%" height={22} />
        <Skeleton width="35%" height={28} />
        <Skeleton width="100%" height={14} />
        <Skeleton width="90%" height={14} />
        <Skeleton width="60%" height={14} />
        <View className="flex-row items-center mt-4 gap-3">
          <Skeleton width={48} height={48} rounded="full" />
          <View className="flex-1">
            <Skeleton width="40%" height={14} className="mb-2" />
            <Skeleton width="30%" height={12} />
          </View>
        </View>
      </View>
    </View>
  );
}

export function StatGridSkeleton() {
  return (
    <View className="flex-row flex-wrap gap-3 p-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <View
          key={i}
          className="flex-1 min-w-[45%] bg-white dark:bg-gray-900 rounded-xl p-4 border border-border-light dark:border-border-dark"
        >
          <Skeleton width={40} height={40} rounded="full" className="mb-2" />
          <Skeleton width="40%" height={24} className="mb-2" />
          <Skeleton width="60%" height={12} />
        </View>
      ))}
    </View>
  );
}
