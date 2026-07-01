import { View, Text, TextInput, type TextInputProps } from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, className, ...props }: InputProps & { className?: string }) {
  return (
    <View className="mb-4">
      {label && (
        <Text className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-1.5">
          {label}
        </Text>
      )}
      <TextInput
        className={`
          bg-gray-100 dark:bg-gray-800 rounded-input px-4 py-3
          text-text-primary-light dark:text-text-primary-dark
          border ${error ? 'border-error' : 'border-transparent'}
          ${className ?? ''}
        `}
        placeholderTextColor="#94A3B8"
        {...props}
      />
      {error && <Text className="text-error text-sm mt-1">{error}</Text>}
      {hint && !error && (
        <Text className="text-text-secondary-light dark:text-text-secondary-dark text-sm mt-1">
          {hint}
        </Text>
      )}
    </View>
  );
}
