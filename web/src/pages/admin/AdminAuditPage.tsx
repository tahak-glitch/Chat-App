import { useQuery } from '@tanstack/react-query';
import { fetchAuditLogs } from '@/lib/admin';
import { EmptyState, Spinner } from '@/components/ui';

export function AdminAuditPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'audit-logs'],
    queryFn: () => fetchAuditLogs(),
  });

  if (isLoading) return <Spinner />;

  const logs = data?.logs ?? [];

  if (!logs.length) {
    return <EmptyState title="No audit logs yet" />;
  }

  return (
    <ul className="divide-y divide-border-light rounded-card border border-border-light bg-white dark:divide-border-dark dark:border-border-dark dark:bg-surface-dark">
      {logs.map((log) => (
        <li key={log.id} className="px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-medium text-slate-900 dark:text-white">{log.action}</p>
            <span className="text-xs text-slate-400">
              {new Date(log.createdAt).toLocaleString()}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {log.user.name} · {log.entityType} {log.entityId}
          </p>
        </li>
      ))}
    </ul>
  );
}
