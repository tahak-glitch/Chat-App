import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Input } from '@/components/ui';
import { signUpWithEmail } from '@/lib/auth';

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function SignupPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !isValidEmail(email) || password.length < 6) {
      setError('Fill all fields. Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const result = await signUpWithEmail({ name: name.trim(), email: email.trim(), password });
      if (result.needsEmailVerification) {
        setError('Check your email to verify your account, then sign in.');
      } else {
        navigate('/login');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background-light px-4 dark:bg-background-dark">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Create account</h1>
          <p className="mt-2 text-slate-500">Join your society on Communex.</p>
        </div>

        {error && (
          <div className="mb-4 rounded-button border border-error/30 bg-red-50 px-4 py-3 text-sm text-error">
            {error}
          </div>
        )}

        <Card>
          <form onSubmit={handleSignup}>
            <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button type="submit" fullWidth loading={loading}>
              Sign up
            </Button>
          </form>
        </Card>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary-600">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
