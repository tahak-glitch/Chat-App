import { View, FlatList, Pressable, Text, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ListingCard } from '@/components/marketplace/ListingCard';
import { EmptyState } from '@/components/ui';
import { useBookmarkedListings } from '@/hooks/useMarketplace';

export default function BookmarksScreen() {
  const router = useRouter();
  const { data: listings, isLoading } = useBookmarkedListings();

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      <View className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark">
        <Pressable onPress={() => router.back()} className="p-1 mr-2">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>
        <Text className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
          Saved listings
        </Text>
      </View>

      {isLoading ? (
        <ActivityIndicator className="mt-8" color="#4F46E5" />
      ) : !listings?.length ? (
        <EmptyState
          icon="bookmark-outline"
          title="No saved listings"
          description="Bookmark listings to find them later"
        />
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ListingCard
              listing={item}
              layout="list"
              onPress={() => router.push(`/listing/${item.id}`)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}
