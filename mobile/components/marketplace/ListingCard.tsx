import { View, Text, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatPrice } from '@/utils/format';
import { getConditionLabel } from '@/services/marketplace';
import { AnimatedPressable } from '@/components/ui';
import type { Listing } from '@/types';

interface ListingCardProps {
  listing: Listing;
  onPress: () => void;
  layout?: 'grid' | 'list';
}

export function ListingCard({ listing, onPress, layout = 'grid' }: ListingCardProps) {
  const imageUrl = listing.images[0]?.url;

  if (layout === 'list') {
    return (
      <AnimatedPressable
        onPress={onPress}
        className="flex-row bg-surface-light dark:bg-surface-dark mx-4 mb-3 rounded-card border border-border-light dark:border-border-dark overflow-hidden"
      >
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} className="w-28 h-28" resizeMode="cover" />
        ) : (
          <View className="w-28 h-28 bg-gray-200 dark:bg-gray-700 items-center justify-center">
            <Ionicons name="image-outline" size={32} color="#94A3B8" />
          </View>
        )}
        <View className="flex-1 p-3 justify-between">
          <Text className="font-semibold text-text-primary-light dark:text-text-primary-dark" numberOfLines={2}>
            {listing.title}
          </Text>
          <Text className="text-lg font-bold text-primary-600 mt-1">
            {formatPrice(listing.price, listing.currency)}
          </Text>
          <View className="flex-row items-center justify-between mt-1">
            <Text className="text-xs text-text-secondary-light">
              {getConditionLabel(listing.condition)}
            </Text>
            <View className="flex-row items-center gap-2">
              <View className="flex-row items-center">
                <Ionicons name="heart" size={12} color="#94A3B8" />
                <Text className="text-xs text-text-secondary-light ml-0.5">
                  {listing.likesCount ?? 0}
                </Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="eye-outline" size={12} color="#94A3B8" />
                <Text className="text-xs text-text-secondary-light ml-0.5">{listing.views}</Text>
              </View>
            </View>
          </View>
        </View>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      className="flex-1 m-1.5 bg-surface-light dark:bg-surface-dark rounded-card border border-border-light dark:border-border-dark overflow-hidden"
      style={{ maxWidth: '48%' }}
    >
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} className="w-full h-36" resizeMode="cover" />
      ) : (
        <View className="w-full h-36 bg-gray-200 dark:bg-gray-700 items-center justify-center">
          <Ionicons name="image-outline" size={40} color="#94A3B8" />
        </View>
      )}
      <View className="p-3">
        <Text
          className="font-semibold text-sm text-text-primary-light dark:text-text-primary-dark"
          numberOfLines={2}
        >
          {listing.title}
        </Text>
        <Text className="text-base font-bold text-primary-600 mt-1">
          {formatPrice(listing.price, listing.currency)}
        </Text>
        <Text className="text-xs text-text-secondary-light mt-0.5">
          {getConditionLabel(listing.condition)}
        </Text>
      </View>
      {listing.isBookmarked && (
        <View className="absolute top-2 right-2 bg-white/90 rounded-full p-1">
          <Ionicons name="bookmark" size={14} color="#4F46E5" />
        </View>
      )}
    </AnimatedPressable>
  );
}
