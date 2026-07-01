import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ListingCard } from '@/components/marketplace/ListingCard';
import { CategoryFilter } from '@/components/marketplace/CategoryFilter';
import { SortFilter, type SortValue } from '@/components/marketplace/SortFilter';
import { EmptyState, ErrorState, ListingGridSkeleton, SearchBar, FadeInView, AnimatedPressable } from '@/components/ui';
import { useCategories, useListings } from '@/hooks/useMarketplace';
import { useAuth } from '@/providers/AuthProvider';
import { useDebounce } from '@/hooks/useTheme';

export default function MarketplaceScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [sortBy, setSortBy] = useState<SortValue>('newest');

  const debouncedSearch = useDebounce(search, 300);
  const { data: categories } = useCategories();

  const {
    data,
    isLoading,
    error,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useListings({
    search: debouncedSearch || undefined,
    categoryId,
    sortBy,
  });

  const listings = data?.pages.flatMap((p) => p.listings) ?? [];

  if (!user?.societyId) {
    return (
      <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
        <View className="px-4 py-3 border-b border-border-light dark:border-border-dark">
          <Text className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
            Marketplace
          </Text>
        </View>
        <EmptyState
          icon="storefront-outline"
          title="Join your society"
          description="Complete your profile to buy and sell within your community"
          actionLabel="Complete profile"
          onAction={() => router.push('/(auth)/complete-profile')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="px-4 py-3 border-b border-border-light dark:border-border-dark">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
            Marketplace
          </Text>
          <View className="flex-row gap-2">
            <AnimatedPressable
              onPress={() => router.push('/listing/bookmarks')}
              className="p-2 rounded-full bg-gray-100 dark:bg-gray-800"
            >
              <Ionicons name="bookmark-outline" size={22} color="#4F46E5" />
            </AnimatedPressable>
            <AnimatedPressable
              onPress={() => router.push('/listing/mine')}
              className="p-2 rounded-full bg-gray-100 dark:bg-gray-800"
            >
              <Ionicons name="list-outline" size={22} color="#4F46E5" />
            </AnimatedPressable>
            <AnimatedPressable
              onPress={() => router.push('/listing/create')}
              className="p-2 rounded-full bg-primary-600"
            >
              <Ionicons name="add" size={24} color="#fff" />
            </AnimatedPressable>
          </View>
        </View>

        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search listings..."
        />
      </View>

      {categories && (
        <CategoryFilter
          categories={categories}
          selectedId={categoryId}
          onSelect={setCategoryId}
        />
      )}

      <SortFilter value={sortBy} onChange={setSortBy} />

      {isLoading ? (
        <ListingGridSkeleton />
      ) : error ? (
        <ErrorState message="Failed to load listings" onRetry={() => refetch()} />
      ) : listings.length === 0 ? (
        <EmptyState
          icon="storefront-outline"
          title="No listings found"
          description="Be the first to sell something in your society"
          actionLabel="Sell item"
          onAction={() => router.push('/listing/create')}
        />
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerClassName="px-2 pb-4"
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#4F46E5" />
          }
          onEndReached={() => hasNextPage && fetchNextPage()}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator className="py-4" color="#4F46E5" />
            ) : null
          }
          renderItem={({ item, index }) => (
            <FadeInView index={index % 6} style={{ flex: 1, maxWidth: '50%' }}>
              <ListingCard
                listing={item}
                onPress={() => router.push(`/listing/${item.id}`)}
              />
            </FadeInView>
          )}
        />
      )}
    </SafeAreaView>
  );
}
