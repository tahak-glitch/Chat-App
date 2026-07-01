import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchChats } from '@/lib/chat';
import { Avatar, EmptyState, Spinner } from '@/components/ui';
import { useAuth } from '@/providers/AuthProvider';
import type { Chat } from '@/types';

function getChatTitle(chat: Chat, currentUserId: string) {
  if (chat.type === 'GROUP') return 'Group chat';
  const other = chat.participants.find((p) => p.userId !== currentUserId);
  return other?.user?.name ?? 'Chat';
}

function getChatPreview(chat: Chat) {
  const last = chat.lastMessage;
  if (!last) return 'No messages yet';
  if (last.isDeleted) return 'Message deleted';
  return last.content ?? '[Media]';
}

export function ChatsPage() {
  const [search, setSearch] = useState('');
  const { data: chats, isLoading, error, refetch } = useQuery({
    queryKey: ['chats', search],
    queryFn: () => fetchChats({ q: search || undefined }),
  });

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border-light px-4 py-4 dark:border-border-dark">
        <div className="mb-3 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Chats</h1>
          <Link
            to="/chats/new"
            className="rounded-full bg-primary-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            New
          </Link>
        </div>
        <input
          type="search"
          placeholder="Search chats…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-input border border-border-light bg-white px-4 py-2 text-sm dark:border-border-dark dark:bg-surface-dark"
        />
      </header>

      {isLoading ? (
        <Spinner />
      ) : error ? (
        <EmptyState title="Failed to load chats" description="Try again." />
      ) : !chats?.length ? (
        <EmptyState title="No conversations yet" description="Start a new chat to connect with neighbors." />
      ) : (
        <ul className="divide-y divide-border-light dark:divide-border-dark">
          {chats.map((chat) => (
            <ChatRow key={chat.id} chat={chat} />
          ))}
        </ul>
      )}

      {error && (
        <button onClick={() => refetch()} className="p-4 text-sm text-primary-600">
          Retry
        </button>
      )}
    </div>
  );
}

function ChatRow({ chat }: { chat: Chat }) {
  const { user } = useAuth();
  const currentUserId = user?.id ?? '';
  const title = getChatTitle(chat, currentUserId);
  const other = chat.participants.find((p) => p.userId !== currentUserId);

  return (
    <li>
      <Link
        to={`/chats/${chat.id}`}
        className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-900/40"
      >
        <Avatar name={title} imageUrl={other?.user?.avatarUrl} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate font-medium text-slate-900 dark:text-white">{title}</p>
            {chat.unreadCount ? (
              <span className="rounded-full bg-primary-600 px-2 py-0.5 text-xs text-white">
                {chat.unreadCount}
              </span>
            ) : null}
          </div>
          <p className="truncate text-sm text-slate-500">{getChatPreview(chat)}</p>
        </div>
      </Link>
    </li>
  );
}
