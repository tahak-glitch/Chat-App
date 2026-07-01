import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const env = {
  apiUrl: (extra.apiUrl as string) ?? 'http://localhost:3001/api/v1',
  supabaseUrl: (extra.supabaseUrl as string) ?? '',
  supabaseAnonKey: (extra.supabaseAnonKey as string) ?? '',
  socketUrl: (extra.socketUrl as string) ?? 'http://localhost:3001',
} as const;

export function validateEnv(): void {
  const missing: string[] = [];
  if (!env.supabaseUrl) missing.push('EXPO_PUBLIC_SUPABASE_URL');
  if (!env.supabaseAnonKey) missing.push('EXPO_PUBLIC_SUPABASE_ANON_KEY');
  if (missing.length > 0) {
    console.warn(`[Env] Missing: ${missing.join(', ')}`);
  }
}
