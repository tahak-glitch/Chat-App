import { ScrollView, Pressable, Text } from 'react-native';
import type { Category } from '@/types';

interface CategoryFilterProps {
  categories: Category[];
  selectedId?: string;
  onSelect: (id?: string) => void;
}

export function CategoryFilter({ categories, selectedId, onSelect }: CategoryFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="px-4 py-2"
      contentContainerStyle={{ gap: 8 }}
    >
      <Pressable
        onPress={() => onSelect(undefined)}
        className={`px-4 py-2 rounded-full ${
          !selectedId ? 'bg-primary-600' : 'bg-gray-100 dark:bg-gray-800'
        }`}
      >
        <Text
          className={`text-sm font-medium ${
            !selectedId ? 'text-white' : 'text-text-secondary-light dark:text-text-secondary-dark'
          }`}
        >
          All
        </Text>
      </Pressable>
      {categories.map((cat) => (
        <Pressable
          key={cat.id}
          onPress={() => onSelect(cat.id)}
          className={`px-4 py-2 rounded-full ${
            selectedId === cat.id ? 'bg-primary-600' : 'bg-gray-100 dark:bg-gray-800'
          }`}
        >
          <Text
            className={`text-sm font-medium ${
              selectedId === cat.id
                ? 'text-white'
                : 'text-text-secondary-light dark:text-text-secondary-dark'
            }`}
          >
            {cat.name}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
