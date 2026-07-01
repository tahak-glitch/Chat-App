import { View, Text } from 'react-native';

interface TypingIndicatorProps {
  names: string[];
}

export function TypingIndicator({ names }: TypingIndicatorProps) {
  if (names.length === 0) return null;

  const label =
    names.length === 1
      ? `${names[0]} is typing...`
      : `${names.slice(0, 2).join(', ')} are typing...`;

  return (
    <View className="px-4 py-1">
      <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark italic">
        {label}
      </Text>
    </View>
  );
}
