import { View, TextInput, type TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SearchBarProps extends TextInputProps {
  containerClassName?: string;
}

export function SearchBar({
  containerClassName,
  className,
  placeholder = 'Search...',
  ...props
}: SearchBarProps) {
  return (
    <View
      className={`flex-row items-center bg-gray-100 dark:bg-gray-800 rounded-input px-3 ${containerClassName ?? ''}`}
    >
      <Ionicons name="search" size={18} color="#94A3B8" />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        className={`flex-1 py-2.5 px-2 text-text-primary-light dark:text-text-primary-dark ${className ?? ''}`}
        {...props}
      />
    </View>
  );
}
