import { useQuery } from '@tanstack/react-query';
import { fetchAdminReports } from '@/lib/admin';
import { EmptyState, Spinner } from '@/components/ui';

export function AdminReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'reports'],
    queryFn: () => fetchAdminReports(),
  });

  if (isLoading) return <Spinner />;

  const reports = data?.reports ?? [];

  if (!reports.length) {
    return <EmptyState title="No reports" description="Reported content will appear here." />;
  }

  return (
    <ul className="divide-y divide-border-light rounded-card border border-border-light bg-white dark:divide-border-dark dark:border-border-dark dark:bg-surface-dark">
      {reports.map((report) => (
        <li key={report.id} className="px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-medium text-slate-900 dark:text-white">
              {report.type} — {report.reason}
            </p>
            <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium dark:bg-slate-800">
              {report.status}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            By {report.reporter.name} · {new Date(report.createdAt).toLocaleDateString()}
          </p>
          {report.description && (
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{report.description}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
