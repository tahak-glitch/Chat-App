import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { handleOAuthCallback } from '@/lib/auth';
import { connectSocket } from '@/lib/socket';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/AuthProvider';
import { Spinner } from '@/components/ui/Spinner';

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const { setAuthResult } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function run() {
      try {
        const result = await handleOAuthCallback();
        if (!result) {
          setError('No session found after sign in.');
          return;
        }
        setAuthResult(result);
        const { data: { session } } = await supabase.auth.getSession();
        if (session) connectSocket(session.access_token);
        navigate(result.needsProfileSetup ? '/complete-profile' : '/chats', { replace: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Authentication failed');
      }
    }

    run();
  }, [navigate, setAuthResult]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <p className="text-error">{error}</p>
      </div>
    );
  }

  return <Spinner />;
}
