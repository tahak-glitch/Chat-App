import * as SecureStore from 'expo-secure-store';

const KEYS = {
  ACCESS_TOKEN: 'communex_access_token',
  REFRESH_TOKEN: 'communex_refresh_token',
  SESSION_EXPIRY: 'communex_session_expiry',
} as const;

export async function saveSession(
  accessToken: string,
  refreshToken: string,
  expiresAt: number,
): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(KEYS.ACCESS_TOKEN, accessToken),
    SecureStore.setItemAsync(KEYS.REFRESH_TOKEN, refreshToken),
    SecureStore.setItemAsync(KEYS.SESSION_EXPIRY, String(expiresAt)),
  ]);
}

export async function getStoredSession(): Promise<{
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
} | null> {
  const [accessToken, refreshToken, expiryStr] = await Promise.all([
    SecureStore.getItemAsync(KEYS.ACCESS_TOKEN),
    SecureStore.getItemAsync(KEYS.REFRESH_TOKEN),
    SecureStore.getItemAsync(KEYS.SESSION_EXPIRY),
  ]);

  if (!accessToken || !refreshToken) return null;

  return {
    accessToken,
    refreshToken,
    expiresAt: expiryStr ? parseInt(expiryStr, 10) : 0,
  };
}

export async function clearSession(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(KEYS.ACCESS_TOKEN),
    SecureStore.deleteItemAsync(KEYS.REFRESH_TOKEN),
    SecureStore.deleteItemAsync(KEYS.SESSION_EXPIRY),
  ]);
}

export async function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(KEYS.ACCESS_TOKEN);
}
