import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { searchUsers, createDirectChat } from '@/lib/chat';
import { Avatar, Input, Spinner } from '@/components/ui';

export function NewChatPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const { data: users, isLoading } = useQuery({
    queryKey: ['user-search', query],
    queryFn: () => searchUsers(query),
    enabled: query.length >= 2,
  });

  const startChat = async (userId: string) => {
    setLoading(true);
    try {
      const chat = await createDirectChat(userId);
      navigate(`/chats/${chat.id}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-border-light px-4 py-4 dark:border-border-dark">
        <button onClick={() => navigate(-1)} className="text-primary-600">
          ← Back
        </button>
        <h1 className="text-lg font-semibold">New chat</h1>
      </header>

      <div className="p-4">
        <Input
          placeholder="Search by name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <ul className="divide-y divide-border-light dark:divide-border-dark">
          {users?.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                disabled={loading}
                onClick={() => startChat(user.id)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-900/40"
              >
                <Avatar name={user.name} imageUrl={user.avatarUrl} />
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">{user.name}</p>
                  <p className="text-sm text-slate-500">
                    {[user.apartmentNumber, user.society?.name].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
