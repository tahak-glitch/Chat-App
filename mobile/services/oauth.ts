import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

WebBrowser.maybeCompleteAuthSession();

const redirectTo = makeRedirectUri({ scheme: 'communex' });

function parseSessionFromUrl(url: string): { access_token: string; refresh_token: string } | null {
  const hashParams = new URLSearchParams(url.split('#')[1] ?? '');
  const queryParams = new URLSearchParams(url.split('?')[1]?.split('#')[0] ?? '');

  const access_token = hashParams.get('access_token') ?? queryParams.get('access_token');
  const refresh_token = hashParams.get('refresh_token') ?? queryParams.get('refresh_token');

  if (!access_token || !refresh_token) return null;
  return { access_token, refresh_token };
}

export async function signInWithOAuth(provider: 'google' | 'apple'): Promise<Session> {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });

  if (error) throw new Error(error.message);
  if (!data.url) throw new Error('No OAuth URL returned');

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

  if (result.type !== 'success') {
    throw new Error('OAuth sign-in was cancelled');
  }

  const tokens = parseSessionFromUrl(result.url);
  if (!tokens) throw new Error('Failed to parse OAuth tokens');

  const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
  });

  if (sessionError) throw new Error(sessionError.message);
  if (!sessionData.session) throw new Error('No session after OAuth');

  return sessionData.session;
}

export async function signInWithAppleNative(): Promise<Session> {
  const AppleAuthentication = await import('expo-apple-authentication');

  const isAvailable = await AppleAuthentication.isAvailableAsync();
  if (!isAvailable) {
    throw new Error('Apple Sign-In is not available on this device');
  }

  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
  });

  if (!credential.identityToken) {
    throw new Error('No identity token from Apple');
  }

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: 'apple',
    token: credential.identityToken,
  });

  if (error) throw new Error(error.message);
  if (!data.session) throw new Error('No session after Apple sign-in');

  if (credential.fullName?.givenName) {
    const fullName = [credential.fullName.givenName, credential.fullName.familyName]
      .filter(Boolean)
      .join(' ');
    if (fullName) {
      await supabase.auth.updateUser({ data: { full_name: fullName } });
    }
  }

  return data.session;
}
