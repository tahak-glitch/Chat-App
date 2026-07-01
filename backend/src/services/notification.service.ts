import { NotificationType, Prisma } from '@prisma/client';
import prisma from '../prisma/client';
import { AppError } from '../middleware/errorHandler';
import { sendPushNotification } from './fcm.service';
import { getIO } from '../socket';
import { isUserOnline } from '../socket/presence';

export interface NotificationData {
  chatId?: string;
  messageId?: string;
  groupId?: string;
  listingId?: string;
  announcementId?: string;
  pollId?: string;
  eventId?: string;
  [key: string]: string | undefined;
}

const defaultSettings = {
  pushEnabled: true,
  messagesEnabled: true,
  groupsEnabled: true,
  marketplaceEnabled: true,
  announcementsEnabled: true,
};

function serializeNotification(n: {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Prisma.JsonValue;
  isRead: boolean;
  createdAt: Date;
}) {
  return {
    id: n.id,
    userId: n.userId,
    type: n.type,
    title: n.title,
    body: n.body,
    data: (n.data as NotificationData | null) ?? null,
    isRead: n.isRead,
    createdAt: n.createdAt.toISOString(),
  };
}

function isTypeEnabled(
  settings: typeof defaultSettings,
  type: NotificationType,
): boolean {
  switch (type) {
    case 'MESSAGE':
    case 'GROUP_MENTION':
      return settings.messagesEnabled;
    case 'GROUP_INVITE':
    case 'EVENT':
    case 'POLL':
      return settings.groupsEnabled;
    case 'ANNOUNCEMENT':
      return settings.announcementsEnabled;
    case 'LISTING_INQUIRY':
    case 'LISTING_LIKE':
      return settings.marketplaceEnabled;
    case 'SYSTEM':
      return true;
    default:
      return true;
  }
}

export async function getOrCreateSettings(userId: string) {
  const existing = await prisma.userNotificationSettings.findUnique({
    where: { userId },
  });
  if (existing) return existing;

  return prisma.userNotificationSettings.create({
    data: { userId, ...defaultSettings },
  });
}

export async function getSettings(userId: string) {
  const settings = await getOrCreateSettings(userId);
  return {
    pushEnabled: settings.pushEnabled,
    messagesEnabled: settings.messagesEnabled,
    groupsEnabled: settings.groupsEnabled,
    marketplaceEnabled: settings.marketplaceEnabled,
    announcementsEnabled: settings.announcementsEnabled,
  };
}

export async function updateSettings(
  userId: string,
  input: Partial<typeof defaultSettings>,
) {
  await getOrCreateSettings(userId);
  const updated = await prisma.userNotificationSettings.update({
    where: { userId },
    data: input,
  });
  return {
    pushEnabled: updated.pushEnabled,
    messagesEnabled: updated.messagesEnabled,
    groupsEnabled: updated.groupsEnabled,
    marketplaceEnabled: updated.marketplaceEnabled,
    announcementsEnabled: updated.announcementsEnabled,
  };
}

export async function registerFcmToken(userId: string, token: string) {
  await prisma.user.update({
    where: { id: userId },
    data: { fcmToken: token },
  });
}

export async function listNotifications(
  userId: string,
  options: { page?: number; limit?: number; unreadOnly?: boolean } = {},
) {
  const page = options.page ?? 1;
  const limit = Math.min(options.limit ?? 20, 50);
  const skip = (page - 1) * limit;

  const where: Prisma.NotificationWhereInput = {
    userId,
    ...(options.unreadOnly && { isRead: false }),
  };

  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.notification.count({ where }),
  ]);

  return {
    notifications: notifications.map(serializeNotification),
    page,
    limit,
    total,
    hasMore: skip + notifications.length < total,
  };
}

export async function getUnreadCount(userId: string) {
  const count = await prisma.notification.count({
    where: { userId, isRead: false },
  });
  return { count };
}

export async function markAsRead(notificationId: string, userId: string) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
  });
  if (!notification) {
    throw new AppError(404, 'Notification not found', 'NOT_FOUND');
  }

  const updated = await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
  });

  return serializeNotification(updated);
}

export async function markAllAsRead(userId: string) {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}

export async function deleteNotification(notificationId: string, userId: string) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
  });
  if (!notification) {
    throw new AppError(404, 'Notification not found', 'NOT_FOUND');
  }

  await prisma.notification.delete({ where: { id: notificationId } });
}

export async function createNotification(input: {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: NotificationData;
  skipPush?: boolean;
}) {
  const settings = await getOrCreateSettings(input.userId);
  if (!isTypeEnabled(settings, input.type)) {
    return null;
  }

  const notification = await prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      body: input.body,
      data: input.data ?? Prisma.JsonNull,
    },
  });

  const serialized = serializeNotification(notification);

  const io = getIO();
  io?.to(`user:${input.userId}`).emit('notification:new', serialized);

  if (!input.skipPush && settings.pushEnabled) {
    const user = await prisma.user.findUnique({
      where: { id: input.userId },
      select: { fcmToken: true },
    });

    if (user?.fcmToken && !isUserOnline(input.userId)) {
      const stringData: Record<string, string> = {
        type: input.type,
        notificationId: notification.id,
      };
      if (input.data) {
        for (const [key, value] of Object.entries(input.data)) {
          if (value !== undefined) stringData[key] = value;
        }
      }

      await sendPushNotification(user.fcmToken, input.title, input.body, stringData);
    }
  }

  return serialized;
}

function formatMessagePreview(message: {
  type: string;
  content?: string | null;
}): string {
  switch (message.type) {
    case 'IMAGE':
      return 'Sent a photo';
    case 'VIDEO':
      return 'Sent a video';
    case 'DOCUMENT':
      return 'Sent a document';
    case 'VOICE':
      return 'Sent a voice message';
    default:
      return message.content?.trim().slice(0, 120) || 'New message';
  }
}

export async function notifyNewMessage(
  message: {
    id: string;
    chatId: string;
    type: string;
    content?: string | null;
    sender?: { name: string } | null;
  },
  senderId: string,
) {
  const [participants, mentions] = await Promise.all([
    prisma.chatParticipant.findMany({
      where: { chatId: message.chatId, leftAt: null, userId: { not: senderId } },
      include: {
        chat: {
          select: {
            type: true,
            groupId: true,
            group: { select: { name: true } },
          },
        },
      },
    }),
    prisma.messageMention.findMany({
      where: { messageId: message.id },
      select: { userId: true },
    }),
  ]);

  const mentionedUserIds = new Set(mentions.map((m) => m.userId));
  const senderName = message.sender?.name ?? 'Someone';
  const preview = formatMessagePreview(message);

  for (const participant of participants) {
    if (participant.isMuted) continue;

    if (participant.chat.type === 'GROUP' && participant.chat.groupId) {
      const membership = await prisma.groupMember.findUnique({
        where: {
          groupId_userId: {
            groupId: participant.chat.groupId,
            userId: participant.userId,
          },
        },
      });
      if (!membership?.isActive) continue;
      if (membership.mutedUntil && membership.mutedUntil > new Date()) continue;
    }

    const isMention = mentionedUserIds.has(participant.userId);
    const type: NotificationType = isMention ? 'GROUP_MENTION' : 'MESSAGE';
    const title =
      participant.chat.type === 'GROUP'
        ? `${senderName} in ${participant.chat.group?.name ?? 'Group'}`
        : senderName;

    await createNotification({
      userId: participant.userId,
      type,
      title,
      body: preview,
      data: { chatId: message.chatId, messageId: message.id },
    });
  }
}

export async function notifyGroupMembers(
  groupId: string,
  senderId: string,
  type: NotificationType,
  title: string,
  body: string,
  data: NotificationData,
) {
  const members = await prisma.groupMember.findMany({
    where: { groupId, isActive: true, userId: { not: senderId } },
  });

  for (const member of members) {
    if (member.mutedUntil && member.mutedUntil > new Date()) continue;

    await createNotification({
      userId: member.userId,
      type,
      title,
      body,
      data: { ...data, groupId },
    });
  }
}

export async function notifyListingLike(
  listing: { id: string; title: string; sellerId: string },
  likerId: string,
) {
  if (listing.sellerId === likerId) return;

  const liker = await prisma.user.findUnique({
    where: { id: likerId },
    select: { name: true },
  });

  await createNotification({
    userId: listing.sellerId,
    type: 'LISTING_LIKE',
    title: 'New like on your listing',
    body: `${liker?.name ?? 'Someone'} liked "${listing.title}"`,
    data: { listingId: listing.id },
  });
}

export async function notifyListingInquiry(
  listing: { id: string; title: string; sellerId: string },
  buyerId: string,
) {
  if (listing.sellerId === buyerId) return;

  const buyer = await prisma.user.findUnique({
    where: { id: buyerId },
    select: { name: true },
  });

  await createNotification({
    userId: listing.sellerId,
    type: 'LISTING_INQUIRY',
    title: 'New inquiry',
    body: `${buyer?.name ?? 'Someone'} is interested in "${listing.title}"`,
    data: { listingId: listing.id },
  });
}
