import { useState, useRef, useCallback } from 'react';
import {
  View,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ChatHeader } from '@/components/chat/ChatHeader';
import { GroupChatHeader } from '@/components/chat/GroupChatHeader';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { MessageInput } from '@/components/chat/MessageInput';
import { TypingIndicator } from '@/components/chat/TypingIndicator';
import { ErrorState, ChatScreenSkeleton, FadeInView } from '@/components/ui';
import { useMessages } from '@/hooks/useMessages';
import { fetchChat, reportUser } from '@/services/chat';
import { useAuth } from '@/providers/AuthProvider';
import type { Message } from '@/types';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const listRef = useRef<FlatList>(null);

  const { data: chat, isLoading: chatLoading, error: chatError } = useQuery({
    queryKey: ['chat', id],
    queryFn: () => fetchChat(id!),
    enabled: !!id,
  });

  const {
    messages,
    isLoading: messagesLoading,
    isFetchingMore,
    hasMore,
    fetchMore,
    typingUserIds,
    sendMessage,
    editMessage,
    deleteMessage,
    sendTyping,
    isSending,
  } = useMessages(id!);

  const typingNames = typingUserIds
    .map((uid) => chat?.participants.find((p) => p.userId === uid)?.user?.name)
    .filter(Boolean) as string[];

  const handleSend = useCallback(
    async (payload: Parameters<typeof sendMessage>[0]) => {
      await sendMessage(payload);
      setReplyTo(null);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    },
    [sendMessage],
  );

  const handleEdit = useCallback(
    async (message: Message) => {
      if (!message.content) return;
      await editMessage({ messageId: message.id, content: message.content });
    },
    [editMessage],
  );

  const handleDelete = useCallback(
    async (message: Message, forEveryone: boolean) => {
      await deleteMessage({ messageId: message.id, forEveryone });
    },
    [deleteMessage],
  );

  const handleReport = useCallback(async (message: Message) => {
    await reportUser({
      type: 'MESSAGE',
      reportedMessageId: message.id,
      reportedUserId: message.senderId,
      reason: 'Inappropriate content',
    });
    Alert.alert('Report submitted', 'Thank you for your report.');
  }, []);

  if (chatLoading || messagesLoading) {
    return <ChatScreenSkeleton />;
  }

  if (chatError || !chat || !user) {
    return <ErrorState title="Chat not found" onRetry={() => {}} />;
  }

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark">
      {chat.type === 'GROUP' ? (
        <GroupChatHeader chat={chat} />
      ) : (
        <ChatHeader chat={chat} currentUserId={user.id} />
      )}

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerClassName="px-4 py-2"
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        onEndReached={() => hasMore && fetchMore()}
        onEndReachedThreshold={0.3}
        ListHeaderComponent={
          isFetchingMore ? <ActivityIndicator className="py-2" color="#4F46E5" /> : null
        }
        renderItem={({ item, index }) => (
          <FadeInView index={Math.min(index, 8)} direction="none">
            <MessageBubble
              message={item}
              isOwn={item.senderId === user.id}
              showSender={chat.type === 'GROUP'}
              onReply={setReplyTo}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onReport={handleReport}
            />
          </FadeInView>
        )}
      />

      <TypingIndicator names={typingNames} />

      <MessageInput
        onSend={handleSend}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
        onTyping={sendTyping}
        disabled={isSending}
      />
    </View>
  );
}
