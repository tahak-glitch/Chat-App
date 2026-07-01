import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchChat } from '@/lib/chat';
import { useMessages } from '@/hooks/useMessages';
import { useAuth } from '@/providers/AuthProvider';
import { Avatar, Spinner } from '@/components/ui';
import type { Chat } from '@/types';

function getChatTitle(chat: Chat, currentUserId: string) {
  if (chat.type === 'GROUP') return 'Group chat';
  const other = chat.participants.find((p) => p.userId !== currentUserId);
  return other?.user?.name ?? 'Chat';
}

export function ChatDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: chat, isLoading: chatLoading } = useQuery({
    queryKey: ['chat', id],
    queryFn: () => fetchChat(id!),
    enabled: !!id,
  });

  const { messages, isLoading: messagesLoading, sendMessage, sendTyping, isSending } =
    useMessages(id!);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (!id || !user) return null;
  if (chatLoading || messagesLoading) return <Spinner />;
  if (!chat) {
    return (
      <div className="p-4">
        <p>Chat not found</p>
        <Link to="/chats">Back to chats</Link>
      </div>
    );
  }

  const title = getChatTitle(chat, user.id);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || isSending) return;
    setText('');
    sendTyping(false);
    await sendMessage({ type: 'TEXT', content });
  };

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-border-light px-4 py-3 dark:border-border-dark">
        <button type="button" onClick={() => navigate('/chats')} className="text-primary-600">
          ←
        </button>
        <Avatar name={title} />
        <h1 className="font-semibold text-slate-900 dark:text-white">{title}</h1>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((message) => {
          const isMine = message.senderId === user.id;
          return (
            <div key={message.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                  isMine
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                }`}
              >
                {message.isDeleted ? (
                  <span className="italic opacity-70">Message deleted</span>
                ) : (
                  message.content
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="flex gap-2 border-t border-border-light p-4 dark:border-border-dark"
      >
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            sendTyping(e.target.value.length > 0);
          }}
          placeholder="Type a message…"
          className="flex-1 rounded-input border border-border-light bg-white px-4 py-2 dark:border-border-dark dark:bg-surface-dark"
        />
        <button
          type="submit"
          disabled={!text.trim() || isSending}
          className="rounded-button bg-primary-600 px-4 py-2 font-medium text-white disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}
