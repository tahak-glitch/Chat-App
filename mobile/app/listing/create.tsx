import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Button, Input } from '@/components/ui';
import { CategoryFilter } from '@/components/marketplace/CategoryFilter';
import { useCategories, useCreateListing } from '@/hooks/useMarketplace';
import { uploadFile } from '@/services/upload';
import type { ListingCondition } from '@/types';

const CONDITIONS: { value: ListingCondition; label: string }[] = [
  { value: 'NEW', label: 'New' },
  { value: 'LIKE_NEW', label: 'Like New' },
  { value: 'GOOD', label: 'Good' },
  { value: 'FAIR', label: 'Fair' },
  { value: 'POOR', label: 'Poor' },
];

export default function CreateListingScreen() {
  const router = useRouter();
  const { data: categories } = useCategories();
  const createListing = useCreateListing();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [condition, setCondition] = useState<ListingCondition>('GOOD');
  const [imageUris, setImageUris] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 5,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUris((prev) => [
        ...prev,
        ...result.assets.map((a) => a.uri).slice(0, 5 - prev.length),
      ]);
    }
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim() || title.length < 3) e.title = 'Title must be at least 3 characters';
    if (!description.trim() || description.length < 10) e.description = 'Description too short';
    if (!price || isNaN(Number(price)) || Number(price) <= 0) e.price = 'Enter a valid price';
    if (!categoryId) e.category = 'Select a category';
    if (imageUris.length === 0) e.images = 'Add at least one photo';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setUploading(true);
    try {
      const imageUrls: string[] = [];
      for (let i = 0; i < imageUris.length; i++) {
        const uri = imageUris[i];
        const url = await uploadFile(uri, `listing-${Date.now()}-${i}.jpg`, 'image/jpeg', 'images');
        imageUrls.push(url);
      }

      const listing = await createListing.mutateAsync({
        categoryId: categoryId!,
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        condition,
        location: location.trim() || undefined,
        images: imageUrls,
      });

      router.replace(`/listing/${listing.id}`);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to create listing');
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark">
          <Pressable onPress={() => router.back()} className="p-1 mr-2">
            <Ionicons name="close" size={24} color="#64748B" />
          </Pressable>
          <Text className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
            Sell an item
          </Text>
        </View>

        <ScrollView className="flex-1 px-4 py-4" keyboardShouldPersistTaps="handled">
          <Text className="text-sm font-medium mb-2 text-text-primary-light dark:text-text-primary-dark">
            Photos
          </Text>
          {errors.images && <Text className="text-error text-sm mb-2">{errors.images}</Text>}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            {imageUris.map((uri, i) => (
              <View key={uri} className="mr-2 relative">
                <Image source={{ uri }} className="w-24 h-24 rounded-lg" />
                <Pressable
                  onPress={() => setImageUris((prev) => prev.filter((_, idx) => idx !== i))}
                  className="absolute -top-1 -right-1 bg-error rounded-full p-0.5"
                >
                  <Ionicons name="close" size={14} color="#fff" />
                </Pressable>
              </View>
            ))}
            {imageUris.length < 5 && (
              <Pressable
                onPress={pickImages}
                className="w-24 h-24 rounded-lg border-2 border-dashed border-primary-300 items-center justify-center"
              >
                <Ionicons name="camera-outline" size={28} color="#4F46E5" />
                <Text className="text-xs text-primary-600 mt-1">Add photo</Text>
              </Pressable>
            )}
          </ScrollView>

          <Input label="Title" placeholder="What are you selling?" value={title} onChangeText={setTitle} error={errors.title} />
          <Input
            label="Description"
            placeholder="Describe your item..."
            value={description}
            onChangeText={setDescription}
            multiline
            error={errors.description}
          />
          <Input
            label="Price (INR)"
            placeholder="0"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            error={errors.price}
          />
          <Input
            label="Location (optional)"
            placeholder="Building, block, etc."
            value={location}
            onChangeText={setLocation}
          />

          <Text className="text-sm font-medium mb-2 text-text-primary-light dark:text-text-primary-dark">
            Category
          </Text>
          {errors.category && <Text className="text-error text-sm mb-2">{errors.category}</Text>}
          {categories && (
            <CategoryFilter
              categories={categories}
              selectedId={categoryId}
              onSelect={setCategoryId}
            />
          )}

          <Text className="text-sm font-medium mt-4 mb-2 text-text-primary-light dark:text-text-primary-dark">
            Condition
          </Text>
          <View className="flex-row flex-wrap gap-2 mb-6">
            {CONDITIONS.map((c) => (
              <Pressable
                key={c.value}
                onPress={() => setCondition(c.value)}
                className={`px-4 py-2 rounded-full ${
                  condition === c.value ? 'bg-primary-600' : 'bg-gray-100 dark:bg-gray-800'
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    condition === c.value ? 'text-white' : 'text-text-secondary-light'
                  }`}
                >
                  {c.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Button
            title="Post listing"
            onPress={handleSubmit}
            loading={uploading || createListing.isPending}
            fullWidth
          />
          <View className="h-8" />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
