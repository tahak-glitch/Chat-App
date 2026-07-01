import { useCallback, useEffect, useRef, useState } from 'react';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchMessages,
  sendMessageApi,
  markChatRead,
  type SendMessagePayload,
} from '@/lib/chat';
import { getSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/auth';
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
    enabled: !!chatId,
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

    socket.on('message:new', onNewMessage);
    socket.on('typing:indicator', onTyping);

    markChatRead(chatId).then(() => {
      socket.emit('message:read', { chatId });
    });

    return () => {
      socket.emit('chat:leave', { chatId });
      socket.off('message:new', onNewMessage);
      socket.off('typing:indicator', onTyping);
    };
  }, [chatId, currentUserId, appendMessage]);

  const sendMutation = useMutation({
    mutationFn: (payload: SendMessagePayload) => sendMessageApi(chatId, payload),
    onSuccess: (message) => appendMessage(message),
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
    typingUserIds,
    sendMessage: sendMutation.mutateAsync,
    sendTyping,
    isSending: sendMutation.isPending,
  };
}
