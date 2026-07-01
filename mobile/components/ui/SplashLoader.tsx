import { View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useEffect } from 'react';

export function SplashLoader() {
  const opacity = useSharedValue(0.5);
  const scale = useSharedValue(0.95);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.5, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    scale.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.95, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [opacity, scale]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View className="flex-1 items-center justify-center bg-background-light dark:bg-background-dark">
      <Animated.View style={logoStyle} className="items-center">
        <View className="w-20 h-20 rounded-3xl bg-primary-600 items-center justify-center mb-4 shadow-lg">
          <Text className="text-white text-3xl font-bold">C</Text>
        </View>
        <Text className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark tracking-tight">
          Communex
        </Text>
        <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
          Your community, connected
        </Text>
      </Animated.View>
    </View>
  );
}
