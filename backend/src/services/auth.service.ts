import { User } from '@prisma/client';
import prisma from '../prisma/client';
import { AppError } from '../middleware/errorHandler';
import { getSupabaseUser } from './supabase.service';
import type { SyncUserInput, UpdateProfileInput } from '../validators/auth.validator';
import { joinUserToSocietyGroups } from './group.service';

const userSelect = {
  id: true,
  supabaseUserId: true,
  email: true,
  phone: true,
  name: true,
  bio: true,
  avatarUrl: true,
  apartmentNumber: true,
  role: true,
  status: true,
  lastSeenAt: true,
  isEmailVerified: true,
  isPhoneVerified: true,
  societyId: true,
  createdAt: true,
  updatedAt: true,
  society: {
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      city: true,
    },
  },
} as const;

export type UserProfile = {
  id: string;
  supabaseUserId: string;
  email: string | null;
  phone: string | null;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  apartmentNumber: string | null;
  role: string;
  status: string;
  lastSeenAt: Date | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  societyId: string | null;
  createdAt: Date;
  updatedAt: Date;
  society: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
    city: string | null;
  } | null;
  groupsJoined: number;
  listingsCount: number;
  isProfileComplete: boolean;
};

function deriveName(
  inputName: string | undefined,
  email: string | undefined | null,
  phone: string | undefined | null,
): string {
  if (inputName?.trim()) return inputName.trim();
  if (email) return email.split('@')[0];
  if (phone) return `User ${phone.slice(-4)}`;
  return 'Communex User';
}

function isProfileComplete(user: { name: string; societyId: string | null }): boolean {
  return user.name.length >= 2 && !!user.societyId;
}

type UserWithSociety = {
  id: string;
  supabaseUserId: string;
  email: string | null;
  phone: string | null;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  apartmentNumber: string | null;
  role: string;
  status: string;
  lastSeenAt: Date | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  societyId: string | null;
  createdAt: Date;
  updatedAt: Date;
  society: UserProfile['society'];
};

async function enrichUser(user: UserWithSociety): Promise<UserProfile> {
  const [groupsJoined, listingsCount] = await Promise.all([
    prisma.groupMember.count({ where: { userId: user.id, isActive: true } }),
    prisma.listing.count({ where: { sellerId: user.id, status: 'ACTIVE' } }),
  ]);

  return {
    ...user,
    groupsJoined,
    listingsCount,
    isProfileComplete: isProfileComplete(user),
  };
}

export async function findUserBySupabaseId(supabaseUserId: string): Promise<User | null> {
  return prisma.user.findUnique({ where: { supabaseUserId } });
}

export async function syncUser(
  supabaseUserId: string,
  input: SyncUserInput = {},
): Promise<UserProfile> {
  const supabaseUser = await getSupabaseUser(supabaseUserId);

  const email = supabaseUser.email ?? null;
  const phone = input.phone ?? supabaseUser.phone ?? null;
  const name = deriveName(
    input.name ?? (supabaseUser.user_metadata?.full_name as string | undefined),
    email,
    phone,
  );

  const existing = await prisma.user.findUnique({ where: { supabaseUserId } });

  if (existing) {
    const updated = await prisma.user.update({
      where: { id: existing.id },
      data: {
        email: email ?? existing.email,
        phone: phone ?? existing.phone,
        name: input.name ? name : existing.name,
        isEmailVerified: !!supabaseUser.email_confirmed_at,
        isPhoneVerified: !!supabaseUser.phone_confirmed_at,
        lastSeenAt: new Date(),
      },
      select: userSelect,
    });
    return enrichUser(updated);
  }

  const created = await prisma.user.create({
    data: {
      supabaseUserId,
      email,
      phone,
      name,
      isEmailVerified: !!supabaseUser.email_confirmed_at,
      isPhoneVerified: !!supabaseUser.phone_confirmed_at,
      lastSeenAt: new Date(),
    },
    select: userSelect,
  });

  return enrichUser(created);
}

export async function getUserProfile(userId: string): Promise<UserProfile> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelect,
  });

  if (!user) {
    throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  }

  return enrichUser(user);
}

export async function updateUserProfile(
  userId: string,
  input: UpdateProfileInput,
): Promise<UserProfile> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  }

  if (input.societyId) {
    const society = await prisma.society.findFirst({
      where: { id: input.societyId, isActive: true },
    });
    if (!society) {
      throw new AppError(400, 'Invalid society', 'INVALID_SOCIETY');
    }
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.bio !== undefined && { bio: input.bio }),
      ...(input.avatarUrl !== undefined && { avatarUrl: input.avatarUrl }),
      ...(input.apartmentNumber !== undefined && { apartmentNumber: input.apartmentNumber }),
      ...(input.societyId !== undefined && { societyId: input.societyId }),
      ...(input.phone !== undefined && { phone: input.phone }),
      ...(input.fcmToken !== undefined && { fcmToken: input.fcmToken }),
    },
    select: userSelect,
  });

  if (input.societyId && input.societyId !== user.societyId) {
    const membership = await prisma.societyMember.upsert({
      where: {
        societyId_userId: { societyId: input.societyId, userId },
      },
      create: {
        societyId: input.societyId,
        userId,
        status: 'PENDING',
      },
      update: { status: 'PENDING' },
    });

    if (membership.status === 'APPROVED') {
      await joinUserToSocietyGroups(userId, input.societyId);
    }
  } else if (input.societyId) {
    const membership = await prisma.societyMember.findUnique({
      where: {
        societyId_userId: { societyId: input.societyId, userId },
      },
    });
    if (membership?.status === 'APPROVED') {
      await joinUserToSocietyGroups(userId, input.societyId);
    }
  }

  return enrichUser(updated);
}

export async function softDeleteUser(userId: string): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { deletedAt: new Date(), status: 'OFFLINE' },
  });
}

export async function updateUserStatus(
  userId: string,
  status: 'ONLINE' | 'OFFLINE' | 'AWAY',
): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { status, lastSeenAt: new Date() },
  });
}
