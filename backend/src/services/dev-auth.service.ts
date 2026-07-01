import jwt from 'jsonwebtoken';
import { config } from '../config';
import { findDevAccount } from '../constants/dev-users';
import { getUserProfile } from './auth.service';
import prisma from '../prisma/client';
import { AppError } from '../middleware/errorHandler';

export function signDevToken(supabaseUserId: string, email: string): string {
  return jwt.sign(
    {
      sub: supabaseUserId,
      email,
      aud: 'authenticated',
      role: 'authenticated',
    },
    config.supabase.jwtSecret,
    { expiresIn: '7d' },
  );
}

export async function devLogin(email: string, password: string) {
  if (!config.devAuth.enabled) {
    throw new AppError(403, 'Dev login is disabled', 'DEV_AUTH_DISABLED');
  }

  const account = findDevAccount(email, password);
  if (!account) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const user = await prisma.user.findUnique({ where: { email: account.email } });
  if (!user || user.deletedAt) {
    throw new AppError(
      401,
      'Demo user not found. Run `npm run db:seed` in the backend.',
      'DEV_USER_NOT_SEEDED',
    );
  }

  const accessToken = signDevToken(user.supabaseUserId, account.email);
  const profile = await getUserProfile(user.id);

  return { accessToken, profile };
}
