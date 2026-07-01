import { View, Text } from 'react-native';

interface AuthHeaderProps {
  title: string;
  subtitle?: string;
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <View className="mb-8">
      <Text className="text-4xl font-bold text-primary-600 mb-2">Communex</Text>
      {subtitle && (
        <Text className="text-base text-text-secondary-light dark:text-text-secondary-dark mb-6">
          {subtitle}
        </Text>
      )}
      <Text className="text-2xl font-semibold text-text-primary-light dark:text-text-primary-dark">
        {title}
      </Text>
    </View>
  );
}
