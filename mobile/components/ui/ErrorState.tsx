import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'Please try again later',
  onRetry,
}: ErrorStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-12">
      <View className="w-20 h-20 rounded-full bg-red-50 dark:bg-red-900/20 items-center justify-center mb-4">
        <Ionicons name="alert-circle-outline" size={40} color="#EF4444" />
      </View>
      <Text className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark text-center">
        {title}
      </Text>
      <Text className="text-text-secondary-light dark:text-text-secondary-dark text-center mt-2">
        {message}
      </Text>
      {onRetry && (
        <View className="mt-6">
          <Button title="Try Again" variant="outline" onPress={onRetry} />
        </View>
      )}
    </View>
  );
}

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <View className="bg-red-50 dark:bg-red-900/30 px-4 py-3 flex-row items-center justify-between">
      <Text className="text-error flex-1 text-sm">{message}</Text>
      {onDismiss && (
        <Pressable onPress={onDismiss} hitSlop={8}>
          <Ionicons name="close" size={20} color="#EF4444" />
        </Pressable>
      )}
    </View>
  );
}
