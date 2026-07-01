import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { useRouter, useSegments } from 'expo-router';
import { supabase } from '@/services/supabase';
import { apiClient } from '@/services/api';
import { connectSocket, disconnectSocket } from '@/services/socket';
import {
  restoreSession,
  signOut as authSignOut,
  type AuthResult,
} from '@/services/auth';
import { useAuthStore } from '@/store';
import type { User, UserProfile } from '@/types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuthResult: (result: AuthResult) => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function useProtectedRoute(isAuthenticated: boolean, isLoading: boolean, needsSetup: boolean) {
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const segmentList = segments as string[];
    const inAuthGroup = segmentList[0] === '(auth)';
    const onCompleteProfile = segmentList.includes('complete-profile');

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup && !onCompleteProfile) {
      if (needsSetup) {
        router.replace('/(auth)/complete-profile');
      } else {
        router.replace('/(tabs)/chats');
      }
    } else if (isAuthenticated && needsSetup && !onCompleteProfile && !inAuthGroup) {
      router.replace('/(auth)/complete-profile');
    }
  }, [isAuthenticated, isLoading, needsSetup, segments, router]);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading, setUser, setAccessToken, setLoading, logout } =
    useAuthStore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);

  useProtectedRoute(isAuthenticated, isLoading, needsSetup);

  const setAuthResult = useCallback(
    (result: AuthResult) => {
      setUser(result.user);
      setProfile(result.profile);
      setNeedsSetup(result.needsProfileSetup);
    },
    [setUser],
  );

  const refreshProfile = useCallback(async () => {
    const { fetchProfile } = await import('@/services/auth');
    const updated = await fetchProfile();
    setProfile(updated);
    setUser({
      id: updated.id,
      supabaseUserId: updated.supabaseUserId,
      email: updated.email,
      phone: updated.phone,
      name: updated.name,
      bio: updated.bio,
      avatarUrl: updated.avatarUrl,
      apartmentNumber: updated.apartmentNumber,
      role: updated.role,
      status: updated.status,
      lastSeenAt: updated.lastSeenAt,
      isEmailVerified: updated.isEmailVerified,
      isPhoneVerified: updated.isPhoneVerified,
      societyId: updated.societyId,
      society: updated.society,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    });
    setNeedsSetup(!updated.isProfileComplete);
  }, [setUser]);

  const signOut = useCallback(async () => {
    disconnectSocket();
    await authSignOut();
    logout();
    setProfile(null);
    setNeedsSetup(false);
  }, [logout]);

  useEffect(() => {
    async function init() {
      try {
        const result = await restoreSession();
        if (result) {
          setAuthResult(result);
          const { data: { session } } = await supabase.auth.getSession();
          if (session) {
            connectSocket(session.access_token);
          }
        }
      } catch (error) {
        console.error('[Auth] Session restore failed:', error);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [setAuthResult, setLoading]);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT') {
          disconnectSocket();
          logout();
          setProfile(null);
          apiClient.setAccessToken(null);
        } else if (session && event === 'TOKEN_REFRESHED') {
          setAccessToken(session.access_token);
          apiClient.setAccessToken(session.access_token);
        }
      },
    );

    return () => subscription.unsubscribe();
  }, [logout, setAccessToken]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAuthenticated,
        isLoading,
        setAuthResult,
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
