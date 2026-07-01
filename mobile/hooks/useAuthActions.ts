import { useState, useCallback } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import {
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  signInWithApple,
  sendPhoneOtp,
  verifyPhoneOtp,
  sendPasswordReset,
  resendVerificationEmail,
} from '@/services/auth';
import { connectSocket } from '@/services/socket';
import { supabase } from '@/services/supabase';
import type { LoginCredentials, SignupData } from '@/types';

export function useAuthActions() {
  const { setAuthResult } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuthResult = useCallback(
    async (result: Awaited<ReturnType<typeof signInWithEmail>>) => {
      setAuthResult(result);
      const { data: { session } } = await supabase.auth.getSession();
      if (session) connectSocket(session.access_token);
      return result;
    },
    [setAuthResult],
  );

  const run = useCallback(
    async <T,>(fn: () => Promise<T>): Promise<T | null> => {
      setIsSubmitting(true);
      setError(null);
      try {
        return await fn();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong');
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  return {
    isSubmitting,
    error,
    clearError: () => setError(null),

    login: (credentials: LoginCredentials) =>
      run(async () => handleAuthResult(await signInWithEmail(credentials))),

    signup: (data: SignupData) =>
      run(async () => signUpWithEmail(data)),

    loginWithGoogle: () =>
      run(async () => handleAuthResult(await signInWithGoogle())),

    loginWithApple: () =>
      run(async () => handleAuthResult(await signInWithApple())),

    sendOtp: (phone: string) => run(async () => { await sendPhoneOtp(phone); }),

    verifyOtp: (phone: string, otp: string) =>
      run(async () => handleAuthResult(await verifyPhoneOtp(phone, otp))),

    resetPassword: (email: string) =>
      run(async () => { await sendPasswordReset(email); }),

    resendVerification: (email: string) =>
      run(async () => { await resendVerificationEmail(email); }),
  };
}
