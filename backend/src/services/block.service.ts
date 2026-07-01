import prisma from '../prisma/client';
import { AppError } from '../middleware/errorHandler';

export async function isBlocked(userId: string, otherUserId: string): Promise<boolean> {
  const block = await prisma.blockedUser.findFirst({
    where: {
      OR: [
        { userId, blockedId: otherUserId },
        { userId: otherUserId, blockedId: userId },
      ],
    },
  });
  return !!block;
}

export async function blockUser(userId: string, blockedId: string): Promise<void> {
  if (userId === blockedId) {
    throw new AppError(400, 'Cannot block yourself', 'INVALID_ACTION');
  }

  const target = await prisma.user.findUnique({ where: { id: blockedId } });
  if (!target || target.deletedAt) {
    throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  }

  await prisma.blockedUser.upsert({
    where: { userId_blockedId: { userId, blockedId } },
    update: {},
    create: { userId, blockedId },
  });
}

export async function unblockUser(userId: string, blockedId: string): Promise<void> {
  await prisma.blockedUser.deleteMany({
    where: { userId, blockedId },
  });
}

export async function getBlockedUserIds(userId: string): Promise<string[]> {
  const blocks = await prisma.blockedUser.findMany({
    where: { userId },
    select: { blockedId: true },
  });
  return blocks.map((b) => b.blockedId);
}

export async function searchUsers(
  query: string,
  currentUserId: string,
  societyId?: string | null,
) {
  const blockedIds = await getBlockedUserIds(currentUserId);

  return prisma.user.findMany({
    where: {
      id: { notIn: [currentUserId, ...blockedIds] },
      deletedAt: null,
      ...(societyId ? { societyId } : {}),
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } },
        { phone: { contains: query } },
        { apartmentNumber: { contains: query, mode: 'insensitive' } },
      ],
    },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      apartmentNumber: true,
      status: true,
      society: { select: { id: true, name: true } },
    },
    take: 20,
  });
}
