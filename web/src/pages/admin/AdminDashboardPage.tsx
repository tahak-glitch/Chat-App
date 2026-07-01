import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchAdminDashboard } from '@/lib/admin';
import { Spinner } from '@/components/ui';

function StatCard({
  label,
  value,
  color = '#4F46E5',
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <div className="rounded-card border border-border-light bg-white p-4 dark:border-border-dark dark:bg-surface-dark">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold" style={{ color }}>
        {value}
      </p>
    </div>
  );
}

export function AdminDashboardPage() {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: fetchAdminDashboard,
  });

  if (isLoading) return <Spinner />;
  if (error || !stats) {
    return <p className="text-error">Failed to load admin dashboard.</p>;
  }

  return (
    <div>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={stats.totalUsers} />
        <StatCard label="Pending reports" value={stats.pendingReports} color="#EF4444" />
        <StatCard label="Pending members" value={stats.pendingMembers} color="#F59E0B" />
        <StatCard label="Active listings" value={stats.activeListings} color="#10B981" />
      </div>

      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Management
      </h2>
      <div className="divide-y divide-border-light rounded-card border border-border-light bg-white dark:divide-border-dark dark:border-border-dark dark:bg-surface-dark">
        <AdminLink to="/admin/reports" label="Review reports" badge={stats.pendingReports} />
        <AdminLink to="/admin/members" label="Approve members" badge={stats.pendingMembers} />
        <AdminLink to="/admin/users" label="Manage users" />
        <AdminLink to="/admin/audit" label="Audit log" />
      </div>
    </div>
  );
}

function AdminLink({
  to,
  label,
  badge,
}: {
  to: string;
  label: string;
  badge?: number;
}) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-900/40"
    >
      <span className="font-medium text-slate-900 dark:text-white">{label}</span>
      <span className="flex items-center gap-2 text-primary-600">
        {badge !== undefined && badge > 0 && (
          <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
            {badge}
          </span>
        )}
        →
      </span>
    </Link>
  );
}
