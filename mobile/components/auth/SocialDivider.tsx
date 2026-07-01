import { View, Text } from 'react-native';

export function SocialDivider() {
  return (
    <View className="flex-row items-center my-6">
      <View className="flex-1 h-px bg-border-light dark:bg-border-dark" />
      <Text className="mx-4 text-text-secondary-light dark:text-text-secondary-dark text-sm">
        or continue with
      </Text>
      <View className="flex-1 h-px bg-border-light dark:bg-border-dark" />
    </View>
  );
}
