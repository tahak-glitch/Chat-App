import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { apiClient } from '@/lib/api';
import { connectSocket, disconnectSocket } from '@/lib/socket';
import {
  restoreSession,
  signOut as authSignOut,
  getStoredAccessToken,
  type AuthResult,
} from '@/lib/auth';
import { useAuthStore } from '@/store/auth';
import type { User, UserProfile } from '@/types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  needsSetup: boolean;
  setAuthResult: (result: AuthResult) => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function useProtectedRoute(
  isAuthenticated: boolean,
  isLoading: boolean,
  needsSetup: boolean,
) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isLoading) return;

    const path = location.pathname;
    const inAuth =
      path.startsWith('/login') ||
      path.startsWith('/signup') ||
      path.startsWith('/auth') ||
      path === '/admin/login';
    const onCompleteProfile = path === '/complete-profile';

    if (!isAuthenticated && !inAuth) {
      navigate('/login', { replace: true });
    } else if (isAuthenticated && inAuth && path !== '/auth/callback') {
      if (needsSetup) {
        navigate('/complete-profile', { replace: true });
      } else {
        const redirect = new URLSearchParams(location.search).get('redirect') ?? '/chats';
        navigate(redirect, { replace: true });
      }
    } else if (isAuthenticated && needsSetup && !onCompleteProfile && !inAuth) {
      navigate('/complete-profile', { replace: true });
    }
  }, [isAuthenticated, isLoading, needsSetup, location.pathname, navigate]);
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
    const { fetchProfile } = await import('@/lib/auth');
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
          const token = getStoredAccessToken();
          if (token) {
            connectSocket(token);
          } else {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) connectSocket(session.access_token);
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
        needsSetup,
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
