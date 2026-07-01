import { useQuery } from '@tanstack/react-query';
import { fetchGroups } from '@/lib/groups';
import { EmptyState, Spinner } from '@/components/ui';

export function GroupsPage() {
  const { data: groups, isLoading, error } = useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
  });

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border-light px-4 py-4 dark:border-border-dark">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Groups</h1>
      </header>

      {isLoading ? (
        <Spinner />
      ) : error ? (
        <EmptyState title="Failed to load groups" />
      ) : !groups?.length ? (
        <EmptyState title="No groups yet" description="Society groups will appear here." />
      ) : (
        <ul className="divide-y divide-border-light dark:divide-border-dark">
          {groups.map((group) => (
            <li key={group.id} className="px-4 py-4">
              <p className="font-semibold text-slate-900 dark:text-white">{group.name}</p>
              <p className="mt-1 text-sm text-slate-500">{group.description ?? group.type}</p>
              <p className="mt-1 text-xs text-slate-400">
                {group.memberCount ?? 0} members
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
