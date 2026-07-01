import { MessageType, Prisma } from '@prisma/client';
import prisma from '../prisma/client';
import { AppError } from '../middleware/errorHandler';
import { isBlocked } from './block.service';
import { isUserOnline } from '../socket/presence';
import type { SendMessageInput } from '../validators/chat.validator';

const userPreview = {
  id: true,
  name: true,
  avatarUrl: true,
  status: true,
  apartmentNumber: true,
} as const;

const messageInclude = {
  sender: { select: userPreview },
  replyTo: {
    select: {
      id: true,
      content: true,
      type: true,
      senderId: true,
      isDeleted: true,
      deletedForEveryone: true,
      sender: { select: { id: true, name: true } },
    },
  },
  receipts: {
    select: { id: true, userId: true, status: true, readAt: true },
  },
  mentions: {
    include: { user: { select: { id: true, name: true } } },
  },
} satisfies Prisma.MessageInclude;

export type SerializedMessage = Prisma.MessageGetPayload<{ include: typeof messageInclude }>;

async function assertChatParticipant(chatId: string, userId: string) {
  const participant = await prisma.chatParticipant.findUnique({
    where: { chatId_userId: { chatId, userId } },
  });
  if (!participant || participant.leftAt) {
    throw new AppError(403, 'Not a participant of this chat', 'FORBIDDEN');
  }
  return participant;
}

async function getOtherParticipant(chatId: string, userId: string) {
  const participants = await prisma.chatParticipant.findMany({
    where: { chatId, leftAt: null },
    select: { userId: true },
  });
  return participants.find((p) => p.userId !== userId)?.userId ?? null;
}

export async function getOrCreateDirectChat(userId: string, otherUserId: string) {
  if (userId === otherUserId) {
    throw new AppError(400, 'Cannot chat with yourself', 'INVALID_ACTION');
  }

  if (await isBlocked(userId, otherUserId)) {
    throw new AppError(403, 'Cannot message this user', 'USER_BLOCKED');
  }

  const otherUser = await prisma.user.findUnique({ where: { id: otherUserId } });
  if (!otherUser || otherUser.deletedAt) {
    throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  }

  const existingChats = await prisma.chat.findMany({
    where: {
      type: 'DIRECT',
      participants: {
        every: { userId: { in: [userId, otherUserId] } },
      },
    },
    include: {
      participants: { include: { user: { select: userPreview } } },
      messages: {
        take: 1,
        orderBy: { createdAt: 'desc' },
        include: messageInclude,
      },
    },
  });

  const existing = existingChats.find((c) => c.participants.length === 2);
  if (existing) {
    return serializeChat(existing, userId);
  }

  const chat = await prisma.chat.create({
    data: {
      type: 'DIRECT',
      participants: {
        create: [{ userId }, { userId: otherUserId }],
      },
    },
    include: {
      participants: { include: { user: { select: userPreview } } },
      messages: { take: 0, include: messageInclude },
    },
  });

  return serializeChat(chat, userId);
}

function serializeChat(
  chat: {
    id: string;
    type: string;
    societyId: string | null;
    groupId: string | null;
    createdAt: Date;
    updatedAt: Date;
    participants: Array<{
      id: string;
      chatId: string;
      userId: string;
      joinedAt: Date;
      isMuted: boolean;
      lastReadAt: Date | null;
      user: { id: string; name: string; avatarUrl: string | null; status: string; apartmentNumber: string | null };
    }>;
    messages: SerializedMessage[];
  },
  currentUserId: string,
) {
  const lastMessage = chat.messages[0] ?? null;
  const unreadCount = lastMessage && lastMessage.senderId !== currentUserId ? 1 : 0;

  return {
    id: chat.id,
    type: chat.type,
    societyId: chat.societyId,
    groupId: chat.groupId,
    participants: chat.participants.map((p) => ({
      id: p.id,
      chatId: p.chatId,
      userId: p.userId,
      joinedAt: p.joinedAt.toISOString(),
      isMuted: p.isMuted,
      lastReadAt: p.lastReadAt?.toISOString() ?? null,
      user: {
        ...p.user,
        isOnline: isUserOnline(p.user.id),
      },
    })),
    lastMessage: lastMessage ? serializeMessage(lastMessage) : null,
    unreadCount,
    createdAt: chat.createdAt.toISOString(),
    updatedAt: chat.updatedAt.toISOString(),
  };
}

export function serializeMessage(message: SerializedMessage) {
  return {
    ...message,
    createdAt: message.createdAt.toISOString(),
    updatedAt: message.updatedAt.toISOString(),
    editedAt: message.editedAt?.toISOString() ?? null,
    deletedAt: message.deletedAt?.toISOString() ?? null,
    replyTo: message.replyTo
      ? {
          ...message.replyTo,
          content:
            message.replyTo.isDeleted || message.replyTo.deletedForEveryone
              ? null
              : message.replyTo.content,
        }
      : null,
    receipts: message.receipts.map((r) => ({
      ...r,
      readAt: r.readAt?.toISOString() ?? null,
    })),
  };
}

export async function listChats(userId: string, options: { search?: string; archived?: boolean }) {
  const archivedChatIds = options.archived
    ? undefined
    : (
        await prisma.archivedChat.findMany({
          where: { userId },
          select: { chatId: true },
        })
      ).map((a) => a.chatId);

  const archivedOnly = options.archived
    ? (
        await prisma.archivedChat.findMany({
          where: { userId },
          select: { chatId: true },
        })
      ).map((a) => a.chatId)
    : undefined;

  const chats = await prisma.chat.findMany({
    where: {
      participants: { some: { userId, leftAt: null } },
      type: 'DIRECT',
      ...(archivedOnly ? { id: { in: archivedOnly } } : {}),
      ...(!options.archived && archivedChatIds?.length
        ? { id: { notIn: archivedChatIds } }
        : {}),
    },
    include: {
      participants: { include: { user: { select: userPreview } } },
      messages: {
        take: 1,
        orderBy: { createdAt: 'desc' },
        where: { isDeleted: false },
        include: messageInclude,
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  let results = chats.map((c) => serializeChat(c, userId));

  if (options.search) {
    const q = options.search.toLowerCase();
    results = results.filter((chat) => {
      const other = chat.participants.find((p) => p.userId !== userId);
      return (
        other?.user?.name.toLowerCase().includes(q) ||
        chat.lastMessage?.content?.toLowerCase().includes(q)
      );
    });
  }

  return results;
}

export async function getChat(chatId: string, userId: string) {
  await assertChatParticipant(chatId, userId);

  const chat = await prisma.chat.findUnique({
    where: { id: chatId },
    include: {
      participants: { include: { user: { select: userPreview } } },
      messages: {
        take: 1,
        orderBy: { createdAt: 'desc' },
        include: messageInclude,
      },
    },
  });

  if (!chat) throw new AppError(404, 'Chat not found', 'NOT_FOUND');
  return serializeChat(chat, userId);
}

export async function getMessages(
  chatId: string,
  userId: string,
  options: { cursor?: string; limit?: number },
) {
  await assertChatParticipant(chatId, userId);

  const limit = Math.min(options.limit ?? 30, 100);

  const messages = await prisma.message.findMany({
    where: {
      chatId,
      ...(options.cursor ? { createdAt: { lt: new Date(options.cursor) } } : {}),
    },
    include: messageInclude,
    orderBy: { createdAt: 'desc' },
    take: limit + 1,
  });

  const hasMore = messages.length > limit;
  const items = hasMore ? messages.slice(0, limit) : messages;

  return {
    messages: items.reverse().map(serializeMessage),
    hasMore,
    cursor: items.length > 0 ? items[0].createdAt.toISOString() : undefined,
  };
}

export async function sendMessage(
  chatId: string,
  senderId: string,
  input: SendMessageInput,
): Promise<ReturnType<typeof serializeMessage>> {
  await assertChatParticipant(chatId, senderId);

  if (input.type === 'TEXT' && !input.content?.trim() && !input.contentEncrypted) {
    throw new AppError(400, 'Message content is required', 'VALIDATION_ERROR');
  }

  if (input.type !== 'TEXT' && !input.mediaUrl) {
    throw new AppError(400, 'Media URL is required for media messages', 'VALIDATION_ERROR');
  }

  const otherUserId = await getOtherParticipant(chatId, senderId);
  const chatMeta = await prisma.chat.findUnique({ where: { id: chatId }, select: { type: true } });
  if (chatMeta?.type === 'DIRECT' && otherUserId && (await isBlocked(senderId, otherUserId))) {
    throw new AppError(403, 'Cannot message this user', 'USER_BLOCKED');
  }

  if (input.replyToId) {
    const replyMsg = await prisma.message.findFirst({
      where: { id: input.replyToId, chatId },
    });
    if (!replyMsg) {
      throw new AppError(400, 'Reply message not found', 'NOT_FOUND');
    }
  }

  const chat = await prisma.chat.findUnique({
    where: { id: chatId },
    select: { type: true, groupId: true },
  });

  const message = await prisma.$transaction(async (tx) => {
    const created = await tx.message.create({
      data: {
        chatId,
        senderId,
        type: input.type as MessageType,
        content: input.content?.trim() ?? null,
        contentEncrypted: input.contentEncrypted ?? null,
        encryptionKeyId: input.encryptionKeyId ?? null,
        mediaUrl: input.mediaUrl ?? null,
        mediaType: input.mediaType ?? null,
        mediaSize: input.mediaSize ?? null,
        mediaDuration: input.mediaDuration ?? null,
        thumbnailUrl: input.thumbnailUrl ?? null,
        replyToId: input.replyToId ?? null,
        status: 'SENT',
      },
      include: messageInclude,
    });

    await tx.chat.update({
      where: { id: chatId },
      data: { updatedAt: new Date() },
    });

    if (chat?.type === 'GROUP' && chat.groupId && input.content) {
      const mentionMatches = input.content.match(/@(\w+(?:\s\w+)?)/g) ?? [];
      if (mentionMatches.length > 0) {
        const members = await tx.groupMember.findMany({
          where: { groupId: chat.groupId, isActive: true },
          include: { user: { select: { id: true, name: true } } },
        });
        for (const match of mentionMatches) {
          const name = match.slice(1).toLowerCase();
          const member = members.find((m) =>
            m.user.name.toLowerCase().includes(name),
          );
          if (member && member.userId !== senderId) {
            await tx.messageMention.create({
              data: { messageId: created.id, userId: member.userId },
            });
          }
        }
      }
    }

    if (chat?.type === 'DIRECT') {
      const otherUserId = await getOtherParticipant(chatId, senderId);
      if (otherUserId) {
        const delivered = isUserOnline(otherUserId);
        await tx.messageReceipt.create({
          data: {
            messageId: created.id,
            userId: otherUserId,
            status: 'DELIVERED',
          },
        });
        if (delivered) {
          await tx.message.update({
            where: { id: created.id },
            data: { status: 'DELIVERED' },
          });
        }
      }
    }

    return tx.message.findUniqueOrThrow({
      where: { id: created.id },
      include: messageInclude,
    });
  });

  const serialized = serializeMessage(message);
  return serialized;
}

export async function editMessage(messageId: string, userId: string, content: string) {
  const message = await prisma.message.findUnique({ where: { id: messageId } });
  if (!message) throw new AppError(404, 'Message not found', 'NOT_FOUND');
  if (message.senderId !== userId) throw new AppError(403, 'Cannot edit this message', 'FORBIDDEN');
  if (message.type !== 'TEXT') throw new AppError(400, 'Only text messages can be edited', 'VALIDATION_ERROR');
  if (message.isDeleted || message.deletedForEveryone) {
    throw new AppError(400, 'Cannot edit deleted message', 'VALIDATION_ERROR');
  }

  const updated = await prisma.message.update({
    where: { id: messageId },
    data: { content, isEdited: true, editedAt: new Date() },
    include: messageInclude,
  });

  return serializeMessage(updated);
}

export async function deleteMessage(messageId: string, userId: string, forEveryone: boolean) {
  const message = await prisma.message.findUnique({ where: { id: messageId } });
  if (!message) throw new AppError(404, 'Message not found', 'NOT_FOUND');
  if (message.senderId !== userId) throw new AppError(403, 'Cannot delete this message', 'FORBIDDEN');

  const updated = await prisma.message.update({
    where: { id: messageId },
    data: {
      isDeleted: true,
      deletedAt: new Date(),
      deletedForEveryone: forEveryone,
      content: forEveryone ? null : message.content,
    },
    include: messageInclude,
  });

  return serializeMessage(updated);
}

export async function forwardMessage(messageId: string, userId: string, targetChatId: string) {
  const original = await prisma.message.findUnique({ where: { id: messageId } });
  if (!original) throw new AppError(404, 'Message not found', 'NOT_FOUND');

  await assertChatParticipant(original.chatId, userId);
  await assertChatParticipant(targetChatId, userId);

  const otherUserId = await getOtherParticipant(targetChatId, userId);
  if (otherUserId && (await isBlocked(userId, otherUserId))) {
    throw new AppError(403, 'Cannot message this user', 'USER_BLOCKED');
  }

  const message = await prisma.$transaction(async (tx) => {
    const created = await tx.message.create({
      data: {
        chatId: targetChatId,
        senderId: userId,
        type: original.type,
        content: original.deletedForEveryone ? null : original.content,
        mediaUrl: original.mediaUrl,
        mediaType: original.mediaType,
        mediaSize: original.mediaSize,
        mediaDuration: original.mediaDuration,
        thumbnailUrl: original.thumbnailUrl,
        forwardedFromId: messageId,
        status: 'SENT',
      },
      include: messageInclude,
    });

    await tx.chat.update({
      where: { id: targetChatId },
      data: { updatedAt: new Date() },
    });

    return created;
  });

  return serializeMessage(message);
}

export async function markChatAsRead(chatId: string, userId: string) {
  await assertChatParticipant(chatId, userId);

  const now = new Date();

  await prisma.$transaction([
    prisma.chatParticipant.update({
      where: { chatId_userId: { chatId, userId } },
      data: { lastReadAt: now },
    }),
    prisma.messageReceipt.updateMany({
      where: {
        userId,
        message: { chatId, senderId: { not: userId } },
        status: { not: 'READ' },
      },
      data: { status: 'READ', readAt: now },
    }),
    prisma.message.updateMany({
      where: {
        chatId,
        senderId: { not: userId },
        status: { not: 'READ' },
      },
      data: { status: 'READ' },
    }),
  ]);

  return { chatId, readAt: now.toISOString() };
}

export async function markMessageDelivered(messageId: string, userId: string) {
  const message = await prisma.message.findUnique({ where: { id: messageId } });
  if (!message || message.senderId === userId) return null;

  await assertChatParticipant(message.chatId, userId);

  await prisma.messageReceipt.upsert({
    where: { messageId_userId: { messageId, userId } },
    update: { status: 'DELIVERED' },
    create: { messageId, userId, status: 'DELIVERED' },
  });

  if (message.status === 'SENT') {
    await prisma.message.update({
      where: { id: messageId },
      data: { status: 'DELIVERED' },
    });
  }

  return { messageId, userId, status: 'DELIVERED' as const };
}

export async function markMessageRead(messageId: string, userId: string) {
  const message = await prisma.message.findUnique({ where: { id: messageId } });
  if (!message || message.senderId === userId) return null;

  await assertChatParticipant(message.chatId, userId);
  const now = new Date();

  await prisma.$transaction([
    prisma.messageReceipt.upsert({
      where: { messageId_userId: { messageId, userId } },
      update: { status: 'READ', readAt: now },
      create: { messageId, userId, status: 'READ', readAt: now },
    }),
    prisma.message.update({
      where: { id: messageId },
      data: { status: 'READ' },
    }),
    prisma.chatParticipant.update({
      where: { chatId_userId: { chatId: message.chatId, userId } },
      data: { lastReadAt: now },
    }),
  ]);

  return { messageId, userId, chatId: message.chatId, readAt: now.toISOString() };
}

export async function archiveChat(chatId: string, userId: string) {
  await assertChatParticipant(chatId, userId);
  await prisma.archivedChat.upsert({
    where: { userId_chatId: { userId, chatId } },
    update: {},
    create: { userId, chatId },
  });
}

export async function unarchiveChat(chatId: string, userId: string) {
  await prisma.archivedChat.deleteMany({ where: { userId, chatId } });
}

export async function searchMessagesInChat(chatId: string, userId: string, query: string) {
  await assertChatParticipant(chatId, userId);

  const messages = await prisma.message.findMany({
    where: {
      chatId,
      isDeleted: false,
      deletedForEveryone: false,
      type: 'TEXT',
      content: { contains: query, mode: 'insensitive' },
    },
    include: messageInclude,
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return messages.map(serializeMessage);
}

export async function setTyping(chatId: string, userId: string, isTyping: boolean) {
  await assertChatParticipant(chatId, userId);

  if (isTyping) {
    await prisma.typingIndicator.upsert({
      where: { chatId_userId: { chatId, userId } },
      update: { isTyping: true, updatedAt: new Date() },
      create: { chatId, userId, isTyping: true },
    });
  } else {
    await prisma.typingIndicator.deleteMany({ where: { chatId, userId } });
  }
}

export async function createReport(
  reporterId: string,
  data: {
    type: 'USER' | 'MESSAGE' | 'LISTING' | 'GROUP';
    reportedUserId?: string;
    reportedMessageId?: string;
    reason: string;
    description?: string;
  },
) {
  return prisma.report.create({
    data: {
      reporterId,
      type: data.type,
      reportedUserId: data.reportedUserId,
      reportedMessageId: data.reportedMessageId,
      reason: data.reason,
      description: data.description,
    },
  });
}
