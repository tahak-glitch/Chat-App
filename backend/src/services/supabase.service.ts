import { createClient, SupabaseClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { AppError } from '../middleware/errorHandler';

export interface SupabaseJwtPayload {
  sub: string;
  email?: string;
  phone?: string;
  role?: string;
  aud: string;
  exp: number;
  iat: number;
}

let supabaseAdmin: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (!supabaseAdmin) {
    supabaseAdmin = createClient(config.supabase.url, config.supabase.serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return supabaseAdmin;
}

export function verifySupabaseToken(token: string): SupabaseJwtPayload {
  try {
    const payload = jwt.verify(token, config.supabase.jwtSecret, {
      algorithms: ['HS256'],
    }) as SupabaseJwtPayload;

    if (payload.aud !== 'authenticated') {
      throw new Error('Invalid audience');
    }

    return payload;
  } catch {
    throw new AppError(401, 'Invalid or expired token', 'INVALID_TOKEN');
  }
}

export async function getSupabaseUser(supabaseUserId: string) {
  const { data, error } = await getSupabaseAdmin().auth.admin.getUserById(supabaseUserId);
  if (error || !data.user) {
    throw new AppError(404, 'Auth user not found', 'USER_NOT_FOUND');
  }
  return data.user;
}
