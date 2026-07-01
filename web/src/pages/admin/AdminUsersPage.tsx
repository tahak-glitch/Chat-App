import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchAdminUsers } from '@/lib/admin';
import { Avatar, EmptyState, Spinner } from '@/components/ui';

export function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', search],
    queryFn: () => fetchAdminUsers({ search: search || undefined }),
  });

  if (isLoading) return <Spinner />;

  const users = data?.users ?? [];

  return (
    <div>
      <input
        type="search"
        placeholder="Search users…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4 w-full rounded-input border border-border-light bg-white px-4 py-2 dark:border-border-dark dark:bg-surface-dark"
      />

      {!users.length ? (
        <EmptyState title="No users found" />
      ) : (
        <ul className="divide-y divide-border-light rounded-card border border-border-light bg-white dark:divide-border-dark dark:border-border-dark dark:bg-surface-dark">
          {users.map((user) => (
            <li key={user.id} className="flex items-center gap-3 px-4 py-3">
              <Avatar name={user.name} imageUrl={user.avatarUrl} />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-900 dark:text-white">
                  {user.name}
                  {user.isSuspended ? ' (suspended)' : ''}
                </p>
                <p className="text-sm text-slate-500">
                  {user.email ?? user.apartmentNumber ?? '—'}
                </p>
              </div>
              <span className="text-xs font-semibold text-primary-600">{user.role}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
