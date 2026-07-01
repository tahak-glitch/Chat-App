import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import {
  fetchCategories,
  fetchListings,
  fetchListing,
  fetchMyListings,
  fetchBookmarkedListings,
  createListing,
  toggleBookmark,
  toggleLike,
  contactSeller,
  markListingSold,
  deleteListing,
  type ListListingsParams,
} from '@/services/marketplace';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 300_000,
  });
}

export function useListings(filters: ListListingsParams) {
  return useInfiniteQuery({
    queryKey: ['listings', filters],
    queryFn: ({ pageParam = 1 }) =>
      fetchListings({ ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
  });
}

export function useListing(id: string) {
  return useQuery({
    queryKey: ['listings', id],
    queryFn: () => fetchListing(id),
    enabled: !!id,
  });
}

export function useMyListings() {
  return useQuery({
    queryKey: ['listings', 'mine'],
    queryFn: fetchMyListings,
  });
}

export function useBookmarkedListings() {
  return useQuery({
    queryKey: ['listings', 'bookmarks'],
    queryFn: fetchBookmarkedListings,
  });
}

export function useCreateListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createListing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export function useToggleBookmark() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: toggleBookmark,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export function useToggleLike() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: toggleLike,
    onSuccess: (_data, listingId) => {
      queryClient.invalidateQueries({ queryKey: ['listings', listingId] });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export function useContactSeller() {
  return useMutation({ mutationFn: contactSeller });
}

export function useMarkSold() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markListingSold,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['listings'] }),
  });
}

export function useDeleteListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteListing,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['listings'] }),
  });
}
