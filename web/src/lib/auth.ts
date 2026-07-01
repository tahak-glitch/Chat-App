import type { Session } from '@supabase/supabase-js';
import { apiClient, ApiError } from './api';
import { supabase } from './supabase';
import { env } from './env';
import type { User, UserProfile, SignupData, LoginCredentials } from '@/types';

const SESSION_KEY = 'communex_session';

function mapUserProfile(data: UserProfile): User {
  return {
    id: data.id,
    supabaseUserId: data.supabaseUserId,
    email: data.email,
    phone: data.phone,
    name: data.name,
    bio: data.bio,
    avatarUrl: data.avatarUrl,
    apartmentNumber: data.apartmentNumber,
    role: data.role,
    status: data.status,
    lastSeenAt: data.lastSeenAt,
    isEmailVerified: data.isEmailVerified,
    isPhoneVerified: data.isPhoneVerified,
    societyId: data.societyId,
    society: data.society,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

async function persistAccessToken(accessToken: string): Promise<void> {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      access_token: accessToken,
      refresh_token: '',
      expires_at: 0,
      dev: true,
    }),
  );
  apiClient.setAccessToken(accessToken);
}

async function persistSession(session: Session): Promise<void> {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_at: session.expires_at,
      dev: false,
    }),
  );
  apiClient.setAccessToken(session.access_token);
}

function authResultFromProfile(profile: UserProfile): AuthResult {
  return {
    user: mapUserProfile(profile),
    profile,
    needsProfileSetup: !profile.isProfileComplete,
    needsEmailVerification: !profile.isEmailVerified,
  };
}

async function syncWithBackend(
  accessToken: string,
  payload?: { name?: string; phone?: string },
): Promise<UserProfile> {
  apiClient.setAccessToken(accessToken);
  const response = await apiClient.post<UserProfile>('/auth/sync', payload ?? {});
  if (!response.data) throw new Error('Failed to sync user');
  return response.data;
}

export interface AuthResult {
  user: User;
  profile: UserProfile;
  needsProfileSetup: boolean;
  needsEmailVerification: boolean;
}

export async function signInWithDev(credentials: LoginCredentials): Promise<AuthResult> {
  const response = await fetch(`${env.apiUrl}/auth/dev-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error?.message ?? 'Dev login failed');
  }

  const { accessToken, profile } = data.data as {
    accessToken: string;
    profile: UserProfile;
  };

  await persistAccessToken(accessToken);
  return authResultFromProfile(profile);
}

export async function signInWithEmail(credentials: LoginCredentials): Promise<AuthResult> {
  if (credentials.email.endsWith('@communex.test')) {
    return signInWithDev(credentials);
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
  });

  if (error) throw new Error(error.message);
  if (!data.session) throw new Error('No session returned');

  await persistSession(data.session);
  const profile = await syncWithBackend(data.session.access_token);

  return authResultFromProfile(profile);
}

export async function signUpWithEmail(data: SignupData): Promise<{
  needsEmailVerification: boolean;
  email: string;
}> {
  const { data: authData, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: { full_name: data.name, phone: data.phone },
    },
  });

  if (error) throw new Error(error.message);

  if (authData.session) {
    await persistSession(authData.session);
    await syncWithBackend(authData.session.access_token, {
      name: data.name,
      phone: data.phone,
    });
  }

  return {
    needsEmailVerification: !authData.session,
    email: data.email,
  };
}

export async function signInWithGoogle(): Promise<AuthResult> {
  const redirectTo = `${window.location.origin}/auth/callback`;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  });

  if (error) throw new Error(error.message);
  if (!data.url) throw new Error('No OAuth URL returned');

  window.location.href = data.url;
  return new Promise(() => {});
}

export async function restoreSession(): Promise<AuthResult | null> {
  const stored = localStorage.getItem(SESSION_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as { access_token?: string; dev?: boolean };
      if (parsed.access_token) {
        apiClient.setAccessToken(parsed.access_token);
        const profile = await fetchProfile();
        return authResultFromProfile(profile);
      }
    } catch (error) {
      if (error instanceof ApiError && error.statusCode === 401) {
        localStorage.removeItem(SESSION_KEY);
      }
    }
  }

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  await persistSession(session);

  try {
    const profile = await syncWithBackend(session.access_token);
    return authResultFromProfile(profile);
  } catch {
    localStorage.removeItem(SESSION_KEY);
    await supabase.auth.signOut();
    return null;
  }
}

export async function fetchProfile(): Promise<UserProfile> {
  const response = await apiClient.get<UserProfile>('/auth/me');
  if (!response.data) throw new Error('Failed to fetch profile');
  return response.data;
}

export async function updateProfile(input: {
  name?: string;
  bio?: string | null;
  avatarUrl?: string | null;
  apartmentNumber?: string | null;
  societyId?: string | null;
  phone?: string | null;
}): Promise<UserProfile> {
  const response = await apiClient.patch<UserProfile>('/auth/profile', input);
  if (!response.data) throw new Error('Failed to update profile');
  return response.data;
}

export function getStoredAccessToken(): string | null {
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) return null;
  try {
    return (JSON.parse(stored) as { access_token?: string }).access_token ?? null;
  } catch {
    return null;
  }
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
  localStorage.removeItem(SESSION_KEY);
  apiClient.setAccessToken(null);
}

export async function handleOAuthCallback(): Promise<AuthResult | null> {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw new Error(error.message);
  if (!session) return null;

  await persistSession(session);
  const profile = await syncWithBackend(session.access_token);
  return authResultFromProfile(profile);
}
