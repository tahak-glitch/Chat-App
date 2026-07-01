import { apiClient } from './api';
import type { Listing, Category, ListingCondition } from '@/types';

export interface ListListingsParams {
  categoryId?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: ListingCondition;
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'nearest';
  latitude?: number;
  longitude?: number;
  page?: number;
  limit?: number;
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await apiClient.get<Category[]>('/listings/categories');
  return response.data ?? [];
}

export async function fetchListings(params: ListListingsParams = {}): Promise<{
  listings: Listing[];
  hasMore: boolean;
  page: number;
}> {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, String(value));
  });
  const qs = query.toString();
  const response = await apiClient.get<Listing[]>(`/listings${qs ? `?${qs}` : ''}`);
  return {
    listings: response.data ?? [],
    hasMore: response.meta?.hasMore ?? false,
    page: response.meta?.page ?? 1,
  };
}

export async function fetchListing(id: string): Promise<Listing> {
  const response = await apiClient.get<Listing>(`/listings/${id}`);
  if (!response.data) throw new Error('Listing not found');
  return response.data;
}

export async function fetchMyListings(): Promise<Listing[]> {
  const response = await apiClient.get<Listing[]>('/listings/mine');
  return response.data ?? [];
}

export async function fetchBookmarkedListings(): Promise<Listing[]> {
  const response = await apiClient.get<Listing[]>('/listings/bookmarks');
  return response.data ?? [];
}

export async function createListing(data: {
  categoryId: string;
  title: string;
  description: string;
  price: number;
  condition: ListingCondition;
  location?: string;
  images: string[];
}): Promise<Listing> {
  const response = await apiClient.post<Listing>('/listings', data);
  if (!response.data) throw new Error('Failed to create listing');
  return response.data;
}

export async function updateListing(
  id: string,
  data: Partial<{
    title: string;
    description: string;
    price: number;
    condition: ListingCondition;
    status: string;
    images: string[];
  }>,
): Promise<Listing> {
  const response = await apiClient.patch<Listing>(`/listings/${id}`, data);
  if (!response.data) throw new Error('Failed to update listing');
  return response.data;
}

export async function deleteListing(id: string): Promise<void> {
  await apiClient.delete(`/listings/${id}`);
}

export async function toggleBookmark(id: string): Promise<{ bookmarked: boolean }> {
  const response = await apiClient.post<{ bookmarked: boolean }>(`/listings/${id}/bookmark`);
  return response.data ?? { bookmarked: false };
}

export async function toggleLike(id: string): Promise<{ liked: boolean; likesCount: number }> {
  const response = await apiClient.post<{ liked: boolean; likesCount: number }>(
    `/listings/${id}/like`,
  );
  return response.data ?? { liked: false, likesCount: 0 };
}

export async function reportListing(
  id: string,
  reason: string,
  description?: string,
): Promise<void> {
  await apiClient.post(`/listings/${id}/report`, { reason, description });
}

export async function contactSeller(id: string): Promise<{
  chatId: string;
  listingId: string;
  listingTitle: string;
}> {
  const response = await apiClient.post<{
    chatId: string;
    listingId: string;
    listingTitle: string;
  }>(`/listings/${id}/contact`);
  if (!response.data) throw new Error('Failed to contact seller');
  return response.data;
}

export async function markListingSold(id: string): Promise<Listing> {
  const response = await apiClient.post<Listing>(`/listings/${id}/sold`);
  if (!response.data) throw new Error('Failed to mark as sold');
  return response.data;
}

const CONDITION_LABELS: Record<ListingCondition, string> = {
  NEW: 'New',
  LIKE_NEW: 'Like New',
  GOOD: 'Good',
  FAIR: 'Fair',
  POOR: 'Poor',
};

export function getConditionLabel(condition: ListingCondition): string {
  return CONDITION_LABELS[condition] ?? condition;
}
