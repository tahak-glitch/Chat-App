import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Input } from '@/components/ui';
import { signInWithEmail, signInWithGoogle, getStoredAccessToken } from '@/lib/auth';
import {
  ADMIN_DEMO_ACCOUNT,
  DEMO_ACCOUNTS,
  DEV_TEST_PASSWORD,
  isDevAuthEnabled,
} from '@/lib/dev-auth';
import { connectSocket } from '@/lib/socket';
import { useAuth } from '@/providers/AuthProvider';

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') ?? '/chats';
  const { setAuthResult } = useAuth();
  const [email, setEmail] = useState(isDevAuthEnabled ? 'user@communex.test' : '');
  const [password, setPassword] = useState(isDevAuthEnabled ? DEV_TEST_PASSWORD : '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const completeLogin = async (
    credentials: { email: string; password: string },
    destination?: string,
  ) => {
    const result = await signInWithEmail(credentials);
    const token = getStoredAccessToken();
    if (token) connectSocket(token);

    const dest = result.needsProfileSetup
      ? '/complete-profile'
      : (destination ?? redirectTo);

    if (!result.needsProfileSetup) {
      navigate(
        { pathname: location.pathname, search: `?redirect=${encodeURIComponent(dest)}` },
        { replace: true },
      );
    }

    setAuthResult(result);
  };

  const validate = () => {
    const errors: typeof fieldErrors = {};
    if (!email.trim()) errors.email = 'Email is required';
    else if (!isValidEmail(email)) errors.email = 'Enter a valid email';
    if (!password) errors.password = 'Password is required';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      await completeLogin({ email: email.trim(), password });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string, destination?: string) => {
    setError(null);
    setEmail(demoEmail);
    setPassword(DEV_TEST_PASSWORD);
    setLoading(true);
    try {
      await completeLogin({ email: demoEmail, password: DEV_TEST_PASSWORD }, destination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminPanelLogin = () => {
    handleDemoLogin(ADMIN_DEMO_ACCOUNT.email, '/admin');
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign in failed');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background-light px-4 dark:bg-background-dark">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Communex</h1>
          <p className="mt-2 text-slate-500">Your community, connected.</p>
        </div>

        {error && (
          <div className="mb-4 rounded-button border border-error/30 bg-red-50 px-4 py-3 text-sm text-error">
            {error}
          </div>
        )}

        {isDevAuthEnabled && (
          <Card className="mb-4 border-primary-300 bg-gradient-to-br from-primary-50 to-indigo-50 dark:border-primary-700 dark:from-primary-900/30 dark:to-indigo-900/20">
            <p className="text-sm font-semibold text-primary-900 dark:text-primary-100">
              Admin panel (demo)
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {ADMIN_DEMO_ACCOUNT.email} · {DEV_TEST_PASSWORD}
            </p>
            <Button
              type="button"
              fullWidth
              className="mt-3"
              loading={loading}
              onClick={handleAdminPanelLogin}
            >
              Sign in to Admin Panel
            </Button>
          </Card>
        )}

        {isDevAuthEnabled && (
          <Card className="mb-4 border-primary-200 bg-primary-50/50 dark:border-primary-800 dark:bg-primary-900/20">
            <p className="mb-3 text-sm font-medium text-primary-800 dark:text-primary-200">
              Other demo accounts
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.filter((a) => a.email !== ADMIN_DEMO_ACCOUNT.email).map((account) => (
                <button
                  key={account.email}
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin(account.email, account.redirectTo)}
                  className="flex w-full items-center justify-between rounded-button border border-border-light bg-white px-3 py-2 text-left text-sm hover:border-primary-400 dark:border-border-dark dark:bg-surface-dark"
                >
                  <span>
                    <span className="font-medium text-slate-900 dark:text-white">{account.label}</span>
                    <span className="ml-2 text-slate-500">{account.email}</span>
                  </span>
                  <span className="text-primary-600">Use →</span>
                </button>
              ))}
            </div>
          </Card>
        )}

        <Card>
          <form onSubmit={handleLogin}>
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              autoComplete="current-password"
            />
            <Button type="submit" fullWidth loading={loading}>
              Sign in
            </Button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-border-light dark:bg-border-dark" />
            <span className="text-xs text-slate-400">or</span>
            <div className="h-px flex-1 bg-border-light dark:bg-border-dark" />
          </div>

          <Button variant="secondary" fullWidth onClick={handleGoogle} disabled={loading}>
            Continue with Google
          </Button>
        </Card>

        <p className="mt-6 text-center text-sm text-slate-500">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-semibold text-primary-600">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
