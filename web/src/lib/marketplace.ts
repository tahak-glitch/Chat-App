import { apiClient } from './api';
import type { Listing, Category } from '@/types';

export async function fetchCategories(): Promise<Category[]> {
  const response = await apiClient.get<Category[]>('/listings/categories');
  return response.data ?? [];
}

export async function fetchListings(params: {
  categoryId?: string;
  search?: string;
  page?: number;
  limit?: number;
} = {}): Promise<{ listings: Listing[]; hasMore: boolean; page: number }> {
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
