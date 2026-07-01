import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { Spinner } from '@/components/ui';

function isAdminRole(role?: string) {
  return role === 'ADMIN' || role === 'SUPER_ADMIN';
}

export function AdminGuard() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login?redirect=/admin" replace />;
  }

  if (!isAdminRole(user?.role)) {
    return <Navigate to="/chats" replace />;
  }

  return <Outlet />;
}

const navItems = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/reports', label: 'Reports' },
  { to: '/admin/members', label: 'Members' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/audit', label: 'Audit' },
];

export function AdminLayout() {
  const { user } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <header className="border-b border-border-light bg-white dark:border-border-dark dark:bg-surface-dark">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">Admin Panel</h1>
            <p className="text-xs text-slate-500">
              {user?.role === 'SUPER_ADMIN' ? 'Platform admin' : user?.society?.name ?? 'Society admin'}
            </p>
          </div>
          <Link to="/chats" className="text-sm font-medium text-primary-600">
            ← Back to app
          </Link>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-2">
          {navItems.map((item) => {
            const active = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${
                  active
                    ? 'bg-primary-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
