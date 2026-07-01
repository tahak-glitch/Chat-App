import { Session } from '@supabase/supabase-js';
import { apiClient } from './api';
import { supabase } from './supabase';
import { saveSession, clearSession } from './storage';
import type { User, UserProfile, SignupData, LoginCredentials } from '@/types';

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

async function persistSession(session: Session): Promise<void> {
  await saveSession(
    session.access_token,
    session.refresh_token,
    session.expires_at ?? 0,
  );
  apiClient.setAccessToken(session.access_token);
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

export async function signInWithEmail(credentials: LoginCredentials): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
  });

  if (error) throw new Error(error.message);
  if (!data.session) throw new Error('No session returned');

  await persistSession(data.session);
  const profile = await syncWithBackend(data.session.access_token);

  return {
    user: mapUserProfile(profile),
    profile,
    needsProfileSetup: !profile.isProfileComplete,
    needsEmailVerification: !profile.isEmailVerified,
  };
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
  const { signInWithOAuth } = await import('./oauth');
  const session = await signInWithOAuth('google');
  await persistSession(session);
  const profile = await syncWithBackend(session.access_token);
  return {
    user: mapUserProfile(profile),
    profile,
    needsProfileSetup: !profile.isProfileComplete,
    needsEmailVerification: !profile.isEmailVerified,
  };
}

export async function signInWithApple(): Promise<AuthResult> {
  const { signInWithAppleNative } = await import('./oauth');
  const session = await signInWithAppleNative();
  await persistSession(session);
  const profile = await syncWithBackend(session.access_token);
  return {
    user: mapUserProfile(profile),
    profile,
    needsProfileSetup: !profile.isProfileComplete,
    needsEmailVerification: !profile.isEmailVerified,
  };
}

export async function sendPhoneOtp(phone: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({ phone });
  if (error) throw new Error(error.message);
}

export async function verifyPhoneOtp(phone: string, otp: string): Promise<AuthResult> {
  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token: otp,
    type: 'sms',
  });

  if (error) throw new Error(error.message);
  if (!data.session) throw new Error('No session returned');

  await persistSession(data.session);
  const profile = await syncWithBackend(data.session.access_token, { phone });

  return {
    user: mapUserProfile(profile),
    profile,
    needsProfileSetup: !profile.isProfileComplete,
    needsEmailVerification: false,
  };
}

export async function sendPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: 'communex://reset-password',
  });
  if (error) throw new Error(error.message);
}

export async function resendVerificationEmail(email: string): Promise<void> {
  const { error } = await supabase.auth.resend({ type: 'signup', email });
  if (error) throw new Error(error.message);
}

export async function restoreSession(): Promise<AuthResult | null> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  await persistSession(session);

  try {
    const profile = await syncWithBackend(session.access_token);
    return {
      user: mapUserProfile(profile),
      profile,
      needsProfileSetup: !profile.isProfileComplete,
      needsEmailVerification: !profile.isEmailVerified,
    };
  } catch {
    await clearSession();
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

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
  await clearSession();
  apiClient.setAccessToken(null);
}

export async function deleteAccount(): Promise<void> {
  await apiClient.delete('/auth/account');
  await signOut();
}
