import { useCallback, useEffect, useRef, useState } from 'react';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchMessages,
  sendMessageApi,
  editMessageApi,
  deleteMessageApi,
  markChatRead,
  type SendMessagePayload,
} from '@/services/chat';
import { getSocket } from '@/services/socket';
import { useAuthStore } from '@/store';
import type { Message } from '@/types';

export function useMessages(chatId: string) {
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((s) => s.user?.id);
  const [typingUserIds, setTypingUserIds] = useState<string[]>([]);
  const typingTimeoutRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const query = useInfiniteQuery({
    queryKey: ['messages', chatId],
    queryFn: ({ pageParam }) => fetchMessages(chatId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.cursor : undefined),
  });

  const messages = query.data?.pages.flatMap((p) => p.messages) ?? [];

  const appendMessage = useCallback(
    (message: Message) => {
      queryClient.setQueryData(['messages', chatId], (old: typeof query.data) => {
        if (!old) return old;
        const lastPage = old.pages[old.pages.length - 1];
        const exists = old.pages.some((p) => p.messages.some((m) => m.id === message.id));
        if (exists) return old;

        return {
          ...old,
          pages: [
            ...old.pages.slice(0, -1),
            { ...lastPage, messages: [...lastPage.messages, message] },
          ],
        };
      });
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
    [chatId, queryClient],
  );

  const updateMessage = useCallback(
    (messageId: string, updates: Partial<Message>) => {
      queryClient.setQueryData(['messages', chatId], (old: typeof query.data) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            messages: page.messages.map((m) =>
              m.id === messageId ? { ...m, ...updates } : m,
            ),
          })),
        };
      });
    },
    [chatId, queryClient],
  );

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !chatId) return;

    socket.emit('chat:join', { chatId });

    const onNewMessage = (message: Message) => {
      if (message.chatId !== chatId) return;
      appendMessage(message);

      if (message.senderId !== currentUserId) {
        socket.emit('message:delivered', { messageId: message.id });
      }
    };

    const onEdit = (data: { messageId: string; content: string; isEdited: boolean; editedAt: string }) => {
      updateMessage(data.messageId, {
        content: data.content,
        isEdited: data.isEdited,
        editedAt: data.editedAt,
      });
    };

    const onDelete = (data: { messageId: string; forEveryone: boolean }) => {
      updateMessage(data.messageId, {
        isDeleted: true,
        deletedForEveryone: data.forEveryone,
        content: data.forEveryone ? null : undefined,
      });
    };

    const onRead = (data: { messageId?: string; chatId?: string; userId: string }) => {
      if (data.chatId === chatId || data.messageId) {
        queryClient.invalidateQueries({ queryKey: ['messages', chatId] });
      }
    };

    const onTyping = (data: { chatId: string; userId: string; isTyping: boolean }) => {
      if (data.chatId !== chatId || data.userId === currentUserId) return;

      if (data.isTyping) {
        setTypingUserIds((prev) => (prev.includes(data.userId) ? prev : [...prev, data.userId]));
        if (typingTimeoutRef.current[data.userId]) {
          clearTimeout(typingTimeoutRef.current[data.userId]);
        }
        typingTimeoutRef.current[data.userId] = setTimeout(() => {
          setTypingUserIds((prev) => prev.filter((id) => id !== data.userId));
        }, 3000);
      } else {
        setTypingUserIds((prev) => prev.filter((id) => id !== data.userId));
      }
    };

    const onDelivered = (data: { messageId: string }) => {
      updateMessage(data.messageId, { status: 'DELIVERED' });
    };

    socket.on('message:new', onNewMessage);
    socket.on('message:edit', onEdit);
    socket.on('message:delete', onDelete);
    socket.on('message:read', onRead);
    socket.on('message:delivered', onDelivered);
    socket.on('typing:indicator', onTyping);

    markChatRead(chatId).then(() => {
      socket.emit('message:read', { chatId });
    });

    return () => {
      socket.emit('chat:leave', { chatId });
      socket.off('message:new', onNewMessage);
      socket.off('message:edit', onEdit);
      socket.off('message:delete', onDelete);
      socket.off('message:read', onRead);
      socket.off('message:delivered', onDelivered);
      socket.off('typing:indicator', onTyping);
    };
  }, [chatId, currentUserId, appendMessage, updateMessage, queryClient]);

  const sendMutation = useMutation({
    mutationFn: (payload: SendMessagePayload) => sendMessageApi(chatId, payload),
    onSuccess: (message) => appendMessage(message),
  });

  const editMutation = useMutation({
    mutationFn: ({ messageId, content }: { messageId: string; content: string }) =>
      editMessageApi(messageId, content),
    onSuccess: (message) => updateMessage(message.id, message),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ messageId, forEveryone }: { messageId: string; forEveryone: boolean }) =>
      deleteMessageApi(messageId, forEveryone),
    onSuccess: (message) => updateMessage(message.id, message),
  });

  const sendTyping = useCallback(
    (isTyping: boolean) => {
      const socket = getSocket();
      if (!socket) return;
      socket.emit(isTyping ? 'typing:start' : 'typing:stop', { chatId });
    },
    [chatId],
  );

  return {
    messages,
    isLoading: query.isLoading,
    isFetchingMore: query.isFetchingNextPage,
    hasMore: query.hasNextPage,
    fetchMore: query.fetchNextPage,
    typingUserIds,
    sendMessage: sendMutation.mutateAsync,
    editMessage: editMutation.mutateAsync,
    deleteMessage: deleteMutation.mutateAsync,
    sendTyping,
    isSending: sendMutation.isPending,
  };
}
