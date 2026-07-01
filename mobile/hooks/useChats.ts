import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchChats, createDirectChat, archiveChat, unarchiveChat } from '@/services/chat';
import { useDebounce } from './useTheme';

export function useChats(search?: string, archived = false) {
  const debouncedSearch = useDebounce(search ?? '', 300);

  return useQuery({
    queryKey: ['chats', debouncedSearch, archived],
    queryFn: () => fetchChats({ q: debouncedSearch || undefined, archived }),
    refetchInterval: 30_000,
  });
}

export function useCreateDirectChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDirectChat,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });
}

export function useArchiveChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: archiveChat,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });
}

export function useUnarchiveChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: unarchiveChat,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });
}
