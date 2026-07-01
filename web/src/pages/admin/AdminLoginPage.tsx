import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithDev, getStoredAccessToken } from '@/lib/auth';
import { ADMIN_DEMO_ACCOUNT } from '@/lib/dev-auth';
import { connectSocket } from '@/lib/socket';
import { useAuth } from '@/providers/AuthProvider';
import { Spinner } from '@/components/ui';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { setAuthResult, user, isAuthenticated, isLoading } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading) return;

    if (isAuthenticated && user && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN')) {
      navigate('/admin', { replace: true });
      return;
    }

    async function autoLogin() {
      try {
        const result = await signInWithDev({
          email: ADMIN_DEMO_ACCOUNT.email,
          password: ADMIN_DEMO_ACCOUNT.password,
        });
        setAuthResult(result);
        const token = getStoredAccessToken();
        if (token) connectSocket(token);
        navigate('/admin', { replace: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Admin login failed');
      }
    }

    autoLogin();
  }, [isLoading, isAuthenticated, user, navigate, setAuthResult]);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
        <p className="text-error">{error}</p>
        <p className="text-sm text-slate-500">
          Run <code className="rounded bg-slate-100 px-1">cd backend && npm run db:seed</code>
        </p>
        <button
          type="button"
          onClick={() => navigate('/login?redirect=/admin')}
          className="text-primary-600 font-medium"
        >
          Try manual login →
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spinner />
    </div>
  );
}
