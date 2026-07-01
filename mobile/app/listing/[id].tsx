import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  Share,
  Alert,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  useListing,
  useToggleBookmark,
  useToggleLike,
  useContactSeller,
  useMarkSold,
  useDeleteListing,
} from '@/hooks/useMarketplace';
import { Avatar, Button, ErrorState, ListingDetailSkeleton } from '@/components/ui';
import { formatPrice, formatRelativeTime } from '@/utils/format';
import { getConditionLabel, reportListing } from '@/services/marketplace';
import { useAuth } from '@/providers/AuthProvider';
import { haptics } from '@/utils/haptics';

const { width } = Dimensions.get('window');

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [imageIndex, setImageIndex] = useState(0);

  const { data: listing, isLoading, error } = useListing(id!);
  const toggleBookmark = useToggleBookmark();
  const toggleLike = useToggleLike();
  const contactSeller = useContactSeller();
  const markSold = useMarkSold();
  const deleteListingMut = useDeleteListing();

  const isOwner = listing?.sellerId === user?.id;

  const handleShare = async () => {
    if (!listing) return;
    await Share.share({
      message: `${listing.title} - ${formatPrice(listing.price, listing.currency)}\nhttps://communex.app/listing/${listing.id}`,
    });
  };

  const handleContact = async () => {
    const result = await contactSeller.mutateAsync(id!);
    router.push(`/chat/${result.chatId}`);
  };

  const handleReport = () => {
    Alert.alert('Report listing', 'Why are you reporting this?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Spam',
        onPress: () => reportListing(id!, 'Spam'),
      },
      {
        text: 'Inappropriate',
        style: 'destructive',
        onPress: () => reportListing(id!, 'Inappropriate content'),
      },
    ]);
  };

  const handleOwnerActions = () => {
    Alert.alert('Manage listing', undefined, [
      {
        text: 'Mark as sold',
        onPress: () => markSold.mutate(id!),
      },
      {
        text: 'Delete listing',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Delete?', 'This cannot be undone', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: async () => {
                await deleteListingMut.mutateAsync(id!);
                router.back();
              },
            },
          ]),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  if (isLoading) {
    return <ListingDetailSkeleton />;
  }

  if (error || !listing) {
    return <ErrorState title="Listing not found" />;
  }

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      <View className="flex-row items-center justify-between px-4 py-2 border-b border-border-light dark:border-border-dark">
        <Pressable onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>
        <View className="flex-row gap-2">
          <Pressable onPress={handleShare} className="p-2">
            <Ionicons name="share-outline" size={22} color="#64748B" />
          </Pressable>
          <Pressable
            onPress={() => {
              haptics.selection();
              toggleBookmark.mutate(id!);
            }}
            className="p-2"
          >
            <Ionicons
              name={listing.isBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={22}
              color="#4F46E5"
            />
          </Pressable>
          {!isOwner && (
            <Pressable onPress={handleReport} className="p-2">
              <Ionicons name="flag-outline" size={22} color="#64748B" />
            </Pressable>
          )}
          {isOwner && (
            <Pressable onPress={handleOwnerActions} className="p-2">
              <Ionicons name="ellipsis-vertical" size={22} color="#64748B" />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView>
        {listing.images.length > 0 ? (
          <View>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => {
                const idx = Math.round(e.nativeEvent.contentOffset.x / width);
                setImageIndex(idx);
              }}
            >
              {listing.images.map((img) => (
                <Image
                  key={img.id}
                  source={{ uri: img.url }}
                  style={{ width, height: 280 }}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
            {listing.images.length > 1 && (
              <View className="flex-row justify-center gap-1.5 py-2">
                {listing.images.map((_, i) => (
                  <View
                    key={i}
                    className={`w-2 h-2 rounded-full ${
                      i === imageIndex ? 'bg-primary-600' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </View>
            )}
          </View>
        ) : (
          <View className="h-48 bg-gray-200 dark:bg-gray-700 items-center justify-center">
            <Ionicons name="image-outline" size={48} color="#94A3B8" />
          </View>
        )}

        <View className="px-4 py-4">
          <Text className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
            {listing.title}
          </Text>
          <Text className="text-3xl font-bold text-primary-600 mt-2">
            {formatPrice(listing.price, listing.currency)}
          </Text>

          <View className="flex-row flex-wrap gap-2 mt-3">
            <View className="px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800">
              <Text className="text-sm text-text-secondary-light">
                {getConditionLabel(listing.condition)}
              </Text>
            </View>
            {listing.category && (
              <View className="px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30">
                <Text className="text-sm text-primary-600">{listing.category.name}</Text>
              </View>
            )}
            {listing.status === 'SOLD' && (
              <View className="px-3 py-1 rounded-full bg-red-100">
                <Text className="text-sm text-error font-medium">Sold</Text>
              </View>
            )}
          </View>

          <View className="flex-row items-center gap-4 mt-4">
            <Pressable
              onPress={() => {
                haptics[listing.isLiked ? 'light' : 'success']();
                toggleLike.mutate(id!);
              }}
              className="flex-row items-center"
            >
              <Ionicons
                name={listing.isLiked ? 'heart' : 'heart-outline'}
                size={22}
                color={listing.isLiked ? '#EF4444' : '#94A3B8'}
              />
              <Text className="ml-1 text-text-secondary-light">
                {listing.likesCount ?? 0}
              </Text>
            </Pressable>
            <View className="flex-row items-center">
              <Ionicons name="eye-outline" size={22} color="#94A3B8" />
              <Text className="ml-1 text-text-secondary-light">{listing.views} views</Text>
            </View>
            <Text className="text-text-secondary-light text-sm">
              {formatRelativeTime(listing.createdAt)}
            </Text>
          </View>

          {listing.location && (
            <View className="flex-row items-center mt-3">
              <Ionicons name="location-outline" size={16} color="#64748B" />
              <Text className="ml-1 text-text-secondary-light">{listing.location}</Text>
            </View>
          )}

          <Text className="text-base text-text-primary-light dark:text-text-primary-dark mt-4 leading-6">
            {listing.description}
          </Text>

          {listing.seller && (
            <View className="flex-row items-center mt-6 p-4 bg-surface-light dark:bg-surface-dark rounded-card border border-border-light dark:border-border-dark">
              <Avatar
                name={listing.seller.name}
                imageUrl={listing.seller.avatarUrl}
                size="lg"
              />
              <View className="ml-3 flex-1">
                <Text className="font-semibold text-text-primary-light dark:text-text-primary-dark">
                  {listing.seller.name}
                </Text>
                <Text className="text-sm text-text-secondary-light">
                  {[listing.seller.apartmentNumber, listing.seller.society?.name]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {!isOwner && listing.status === 'ACTIVE' && (
        <View className="px-4 py-3 border-t border-border-light dark:border-border-dark">
          <Button
            title="Contact seller"
            onPress={handleContact}
            loading={contactSeller.isPending}
            fullWidth
          />
        </View>
      )}
    </SafeAreaView>
  );
}
