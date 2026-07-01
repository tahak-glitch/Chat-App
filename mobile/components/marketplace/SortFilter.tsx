import { ScrollView, Pressable, Text } from 'react-native';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price ↑' },
  { value: 'price_desc', label: 'Price ↓' },
  { value: 'nearest', label: 'Nearby' },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]['value'];

interface SortFilterProps {
  value: SortValue;
  onChange: (value: SortValue) => void;
}

export function SortFilter({ value, onChange }: SortFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="px-4 pb-2"
      contentContainerStyle={{ gap: 8 }}
    >
      {SORT_OPTIONS.map((opt) => (
        <Pressable
          key={opt.value}
          onPress={() => onChange(opt.value)}
          className={`px-3 py-1.5 rounded-button border ${
            value === opt.value
              ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30'
              : 'border-border-light dark:border-border-dark'
          }`}
        >
          <Text
            className={`text-xs font-medium ${
              value === opt.value ? 'text-primary-600' : 'text-text-secondary-light'
            }`}
          >
            {opt.label}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export type { SortValue };
