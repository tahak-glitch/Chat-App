import { GroupMemberRole, Prisma } from '@prisma/client';
import { randomBytes } from 'crypto';
import prisma from '../prisma/client';
import { AppError } from '../middleware/errorHandler';
import { seedDefaultSocietyGroups } from './society-groups.seed';
import { notifyGroupMembers } from './notification.service';

const userPreview = {
  id: true,
  name: true,
  avatarUrl: true,
  status: true,
  apartmentNumber: true,
} as const;

const ROLE_RANK: Record<GroupMemberRole, number> = {
  MEMBER: 0,
  MODERATOR: 1,
  ADMIN: 2,
};

function generateInviteCode(): string {
  return randomBytes(6).toString('hex');
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function getMembership(groupId: string, userId: string) {
  return prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId } },
  });
}

export async function assertGroupMember(groupId: string, userId: string) {
  const member = await getMembership(groupId, userId);
  if (!member || !member.isActive) {
    throw new AppError(403, 'Not a group member', 'FORBIDDEN');
  }
  return member;
}

export async function assertGroupModerator(groupId: string, userId: string) {
  const member = await assertGroupMember(groupId, userId);
  if (ROLE_RANK[member.role] < ROLE_RANK.MODERATOR) {
    throw new AppError(403, 'Moderator access required', 'FORBIDDEN');
  }
  return member;
}

export async function assertGroupAdmin(groupId: string, userId: string) {
  const member = await assertGroupMember(groupId, userId);
  if (member.role !== 'ADMIN') {
    throw new AppError(403, 'Admin access required', 'FORBIDDEN');
  }
  return member;
}

async function addChatParticipant(chatId: string, userId: string) {
  await prisma.chatParticipant.upsert({
    where: { chatId_userId: { chatId, userId } },
    update: { leftAt: null },
    create: { chatId, userId },
  });
}

export async function ensureSocietyGroupsExist(societyId: string, createdById: string) {
  const count = await prisma.group.count({ where: { societyId } });
  if (count === 0) {
    await seedDefaultSocietyGroups(societyId, createdById);
  }
}

export async function joinUserToSocietyGroups(userId: string, societyId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return;

  await ensureSocietyGroupsExist(societyId, userId);

  const groups = await prisma.group.findMany({
    where: { societyId },
    include: { chat: true },
  });

  for (const group of groups) {
    await prisma.groupMember.upsert({
      where: { groupId_userId: { groupId: group.id, userId } },
      update: { isActive: true },
      create: { groupId: group.id, userId, role: 'MEMBER' },
    });

    if (group.chat) {
      await addChatParticipant(group.chat.id, userId);
    }
  }
}

function serializeGroup(
  group: Prisma.GroupGetPayload<{
    include: {
      society: { select: { id: true; name: true } };
      chat: { select: { id: true } };
      _count: { select: { members: true } };
    };
  }>,
  membership?: { role: GroupMemberRole; mutedUntil: Date | null } | null,
) {
  return {
    id: group.id,
    societyId: group.societyId,
    name: group.name,
    slug: group.slug,
    description: group.description,
    type: group.type,
    avatarUrl: group.avatarUrl,
    isPrivate: group.isPrivate,
    inviteCode: membership && ROLE_RANK[membership.role] >= ROLE_RANK.MODERATOR ? group.inviteCode : undefined,
    qrCodeUrl: group.qrCodeUrl,
    createdById: group.createdById,
    memberCount: group._count.members,
    chatId: group.chat?.id ?? null,
    society: group.society,
    myRole: membership?.role ?? null,
    isMember: !!membership?.role,
    isMuted: membership?.mutedUntil ? membership.mutedUntil > new Date() : false,
    mutedUntil: membership?.mutedUntil?.toISOString() ?? null,
    createdAt: group.createdAt.toISOString(),
    updatedAt: group.updatedAt.toISOString(),
  };
}

export async function listUserGroups(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.societyId) {
    return [];
  }

  await joinUserToSocietyGroups(userId, user.societyId);

  const groups = await prisma.group.findMany({
    where: { societyId: user.societyId },
    include: {
      society: { select: { id: true, name: true } },
      chat: { select: { id: true } },
      _count: { select: { members: { where: { isActive: true } } } },
    },
    orderBy: { name: 'asc' },
  });

  const memberships = await prisma.groupMember.findMany({
    where: { userId, isActive: true },
  });
  const membershipMap = new Map(memberships.map((m) => [m.groupId, m]));

  return groups.map((g) => serializeGroup(g, membershipMap.get(g.id)));
}

export async function getGroup(groupId: string, userId: string) {
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: {
      society: { select: { id: true, name: true } },
      chat: { select: { id: true } },
      _count: { select: { members: { where: { isActive: true } } } },
    },
  });

  if (!group) throw new AppError(404, 'Group not found', 'NOT_FOUND');

  const membership = await getMembership(groupId, userId);
  if (!membership?.isActive && group.isPrivate) {
    throw new AppError(403, 'Not a group member', 'FORBIDDEN');
  }

  return serializeGroup(group, membership);
}

export async function joinByInviteCode(userId: string, inviteCode: string) {
  const group = await prisma.group.findUnique({
    where: { inviteCode },
    include: { chat: true, society: true },
  });

  if (!group) throw new AppError(404, 'Invalid invite code', 'NOT_FOUND');

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.societyId && user.societyId !== group.societyId) {
    throw new AppError(403, 'You can only join groups in your society', 'FORBIDDEN');
  }

  if (!user?.societyId) {
    await prisma.user.update({
      where: { id: userId },
      data: { societyId: group.societyId },
    });
  }

  await prisma.groupMember.upsert({
    where: { groupId_userId: { groupId: group.id, userId } },
    update: { isActive: true },
    create: { groupId: group.id, userId, role: 'MEMBER' },
  });

  if (group.chat) {
    await addChatParticipant(group.chat.id, userId);
  }

  return getGroup(group.id, userId);
}

export async function joinGroup(groupId: string, userId: string) {
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: { chat: true },
  });
  if (!group) throw new AppError(404, 'Group not found', 'NOT_FOUND');

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.societyId !== group.societyId) {
    throw new AppError(403, 'Must belong to the same society', 'FORBIDDEN');
  }

  await prisma.groupMember.upsert({
    where: { groupId_userId: { groupId, userId } },
    update: { isActive: true },
    create: { groupId, userId, role: 'MEMBER' },
  });

  if (group.chat) {
    await addChatParticipant(group.chat.id, userId);
  }

  return getGroup(groupId, userId);
}

export async function leaveGroup(groupId: string, userId: string) {
  const member = await assertGroupMember(groupId, userId);
  if (member.role === 'ADMIN') {
    const adminCount = await prisma.groupMember.count({
      where: { groupId, role: 'ADMIN', isActive: true },
    });
    if (adminCount <= 1) {
      throw new AppError(400, 'Cannot leave as the only admin', 'INVALID_ACTION');
    }
  }

  await prisma.groupMember.update({
    where: { groupId_userId: { groupId, userId } },
    data: { isActive: false },
  });

  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: { chat: true },
  });

  if (group?.chat) {
    await prisma.chatParticipant.updateMany({
      where: { chatId: group.chat.id, userId },
      data: { leftAt: new Date() },
    });
  }
}

export async function removeMember(groupId: string, adminId: string, targetUserId: string) {
  await assertGroupModerator(groupId, adminId);

  const target = await getMembership(groupId, targetUserId);
  if (!target) throw new AppError(404, 'Member not found', 'NOT_FOUND');

  const adminMember = await getMembership(groupId, adminId);
  if (ROLE_RANK[target.role] >= ROLE_RANK[adminMember!.role] && adminId !== targetUserId) {
    throw new AppError(403, 'Cannot remove member with equal or higher role', 'FORBIDDEN');
  }

  await prisma.groupMember.update({
    where: { groupId_userId: { groupId, userId: targetUserId } },
    data: { isActive: false },
  });

  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: { chat: true },
  });

  if (group?.chat) {
    await prisma.chatParticipant.updateMany({
      where: { chatId: group.chat.id, userId: targetUserId },
      data: { leftAt: new Date() },
    });
  }
}

export async function updateMemberRole(
  groupId: string,
  adminId: string,
  targetUserId: string,
  role: GroupMemberRole,
) {
  await assertGroupAdmin(groupId, adminId);

  await prisma.groupMember.update({
    where: { groupId_userId: { groupId, userId: targetUserId } },
    data: { role },
  });
}

export async function muteGroup(groupId: string, userId: string, hours?: number) {
  await assertGroupMember(groupId, userId);

  const mutedUntil = hours
    ? new Date(Date.now() + hours * 60 * 60 * 1000)
    : new Date('2099-12-31');

  await prisma.groupMember.update({
    where: { groupId_userId: { groupId, userId } },
    data: { mutedUntil },
  });
}

export async function unmuteGroup(groupId: string, userId: string) {
  await prisma.groupMember.update({
    where: { groupId_userId: { groupId, userId } },
    data: { mutedUntil: null },
  });
}

export async function getGroupMembers(groupId: string, userId: string) {
  await assertGroupMember(groupId, userId);

  const members = await prisma.groupMember.findMany({
    where: { groupId, isActive: true },
    include: { user: { select: userPreview } },
    orderBy: [{ role: 'desc' }, { joinedAt: 'asc' }],
  });

  return members.map((m) => ({
    id: m.id,
    groupId: m.groupId,
    userId: m.userId,
    role: m.role,
    joinedAt: m.joinedAt.toISOString(),
    mutedUntil: m.mutedUntil?.toISOString() ?? null,
    isActive: m.isActive,
    user: m.user,
  }));
}

export async function getInviteInfo(groupId: string, userId: string) {
  await assertGroupModerator(groupId, userId);

  const group = await prisma.group.findUnique({ where: { id: groupId } });
  if (!group) throw new AppError(404, 'Group not found', 'NOT_FOUND');

  return {
    inviteCode: group.inviteCode,
    inviteLink: `https://communex.app/join/${group.inviteCode}`,
    qrData: `communex://join/${group.inviteCode}`,
  };
}

// ─── Announcements ───

export async function listAnnouncements(groupId: string, userId: string) {
  await assertGroupMember(groupId, userId);

  const announcements = await prisma.announcement.findMany({
    where: { groupId },
    include: { createdBy: { select: userPreview } },
    orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
  });

  return announcements.map((a) => ({
    ...a,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
  }));
}

export async function createAnnouncement(
  groupId: string,
  userId: string,
  data: { title: string; content: string; isPinned?: boolean },
) {
  await assertGroupModerator(groupId, userId);

  const announcement = await prisma.announcement.create({
    data: {
      groupId,
      createdById: userId,
      title: data.title,
      content: data.content,
      isPinned: data.isPinned ?? false,
    },
    include: {
      createdBy: { select: userPreview },
      group: { select: { name: true } },
    },
  });

  notifyGroupMembers(
    groupId,
    userId,
    'ANNOUNCEMENT',
    announcement.group.name,
    data.title,
    { groupId, announcementId: announcement.id },
  ).catch(console.error);

  return {
    ...announcement,
    createdAt: announcement.createdAt.toISOString(),
    updatedAt: announcement.updatedAt.toISOString(),
  };
}

// ─── Polls ───

export async function listPolls(groupId: string, userId: string) {
  await assertGroupMember(groupId, userId);

  const polls = await prisma.poll.findMany({
    where: { groupId },
    include: {
      options: { include: { _count: { select: { votes: true } } } },
      votes: { where: { userId } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return polls.map((poll) => {
    const totalVotes = poll.options.reduce((sum, o) => sum + o._count.votes, 0);
    return {
      id: poll.id,
      groupId: poll.groupId,
      createdById: poll.createdById,
      question: poll.question,
      isMultipleChoice: poll.isMultipleChoice,
      expiresAt: poll.expiresAt?.toISOString() ?? null,
      createdAt: poll.createdAt.toISOString(),
      hasVoted: poll.votes.length > 0,
      totalVotes,
      options: poll.options.map((o) => ({
        id: o.id,
        pollId: o.pollId,
        text: o.text,
        sortOrder: o.sortOrder,
        voteCount: o._count.votes,
        percentage: totalVotes > 0 ? Math.round((o._count.votes / totalVotes) * 100) : 0,
      })),
    };
  });
}

export async function createPoll(
  groupId: string,
  userId: string,
  data: {
    question: string;
    isMultipleChoice?: boolean;
    expiresAt?: string;
    options: string[];
  },
) {
  await assertGroupModerator(groupId, userId);

  const poll = await prisma.poll.create({
    data: {
      groupId,
      createdById: userId,
      question: data.question,
      isMultipleChoice: data.isMultipleChoice ?? false,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      options: {
        create: data.options.map((text, i) => ({ text, sortOrder: i })),
      },
    },
    include: { options: true, group: { select: { name: true } } },
  });

  notifyGroupMembers(
    groupId,
    userId,
    'POLL',
    poll.group.name,
    `New poll: ${data.question}`,
    { groupId, pollId: poll.id },
  ).catch(console.error);

  return poll;
}

export async function votePoll(
  pollId: string,
  userId: string,
  optionIds: string[],
) {
  const poll = await prisma.poll.findUnique({
    where: { id: pollId },
    include: { options: true },
  });
  if (!poll) throw new AppError(404, 'Poll not found', 'NOT_FOUND');

  await assertGroupMember(poll.groupId, userId);

  if (poll.expiresAt && poll.expiresAt < new Date()) {
    throw new AppError(400, 'Poll has expired', 'POLL_EXPIRED');
  }

  if (!poll.isMultipleChoice && optionIds.length > 1) {
    throw new AppError(400, 'Only one option allowed', 'VALIDATION_ERROR');
  }

  await prisma.pollVote.deleteMany({ where: { pollId, userId } });

  for (const optionId of optionIds) {
    const valid = poll.options.some((o) => o.id === optionId);
    if (!valid) throw new AppError(400, 'Invalid option', 'VALIDATION_ERROR');

    await prisma.pollVote.create({
      data: { pollId, optionId, userId },
    });
  }

  return listPolls(poll.groupId, userId);
}

// ─── Events ───

export async function listEvents(groupId: string, userId: string) {
  await assertGroupMember(groupId, userId);

  const events = await prisma.event.findMany({
    where: { groupId },
    include: {
      createdBy: { select: userPreview },
      attendees: { where: { userId } },
      _count: { select: { attendees: true } },
    },
    orderBy: { startDate: 'asc' },
  });

  return events.map((e) => ({
    id: e.id,
    groupId: e.groupId,
    createdById: e.createdById,
    title: e.title,
    description: e.description,
    startDate: e.startDate.toISOString(),
    endDate: e.endDate?.toISOString() ?? null,
    location: e.location,
    coverImageUrl: e.coverImageUrl,
    maxAttendees: e.maxAttendees,
    attendeeCount: e._count.attendees,
    userStatus: e.attendees[0]?.status ?? null,
    createdBy: e.createdBy,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  }));
}

export async function createEvent(
  groupId: string,
  userId: string,
  data: {
    title: string;
    description?: string;
    startDate: string;
    endDate?: string;
    location?: string;
    coverImageUrl?: string;
    maxAttendees?: number;
  },
) {
  await assertGroupModerator(groupId, userId);

  const event = await prisma.event.create({
    data: {
      groupId,
      createdById: userId,
      title: data.title,
      description: data.description,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
      location: data.location,
      coverImageUrl: data.coverImageUrl,
      maxAttendees: data.maxAttendees,
    },
    include: {
      createdBy: { select: userPreview },
      group: { select: { name: true } },
    },
  });

  notifyGroupMembers(
    groupId,
    userId,
    'EVENT',
    event.group.name,
    `New event: ${data.title}`,
    { groupId, eventId: event.id },
  ).catch(console.error);

  return {
    ...event,
    startDate: event.startDate.toISOString(),
    endDate: event.endDate?.toISOString() ?? null,
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  };
}

export async function rsvpEvent(
  eventId: string,
  userId: string,
  status: 'GOING' | 'INTERESTED' | 'NOT_GOING',
) {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new AppError(404, 'Event not found', 'NOT_FOUND');

  await assertGroupMember(event.groupId, userId);

  await prisma.eventAttendee.upsert({
    where: { eventId_userId: { eventId, userId } },
    update: { status },
    create: { eventId, userId, status },
  });
}

// ─── Pinned Messages ───

export async function pinMessage(groupId: string, userId: string, messageId: string) {
  await assertGroupModerator(groupId, userId);

  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: { chat: true },
  });

  if (!group?.chat) throw new AppError(400, 'Group has no chat', 'INVALID_ACTION');

  const message = await prisma.message.findFirst({
    where: { id: messageId, chatId: group.chat.id },
  });
  if (!message) throw new AppError(404, 'Message not found in group chat', 'NOT_FOUND');

  await prisma.pinnedMessage.upsert({
    where: { messageId },
    update: { pinnedById: userId, pinnedAt: new Date() },
    create: { groupId, messageId, pinnedById: userId },
  });
}

export async function unpinMessage(groupId: string, userId: string, messageId: string) {
  await assertGroupModerator(groupId, userId);
  await prisma.pinnedMessage.deleteMany({ where: { groupId, messageId } });
}

export async function getPinnedMessages(groupId: string, userId: string) {
  await assertGroupMember(groupId, userId);

  const pinned = await prisma.pinnedMessage.findMany({
    where: { groupId },
    include: {
      message: {
        include: {
          sender: { select: userPreview },
        },
      },
      pinnedBy: { select: userPreview },
    },
    orderBy: { pinnedAt: 'desc' },
  });

  return pinned.map((p) => ({
    id: p.id,
    groupId: p.groupId,
    messageId: p.messageId,
    pinnedAt: p.pinnedAt.toISOString(),
    message: p.message,
    pinnedBy: p.pinnedBy,
  }));
}

export async function createCustomGroup(
  userId: string,
  data: { name: string; description?: string; type?: string; isPrivate?: boolean },
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.societyId) {
    throw new AppError(400, 'Join a society first', 'NO_SOCIETY');
  }

  const slug = `${slugify(data.name)}-${randomBytes(3).toString('hex')}`;

  const group = await prisma.group.create({
    data: {
      societyId: user.societyId,
      name: data.name,
      slug,
      description: data.description,
      type: (data.type as 'CUSTOM') ?? 'CUSTOM',
      isPrivate: data.isPrivate ?? true,
      inviteCode: generateInviteCode(),
      createdById: userId,
      members: {
        create: { userId, role: 'ADMIN' },
      },
      chat: {
        create: {
          type: 'GROUP',
          societyId: user.societyId,
          participants: { create: { userId } },
        },
      },
    },
    include: {
      society: { select: { id: true, name: true } },
      chat: { select: { id: true } },
      _count: { select: { members: true } },
    },
  });

  const membership = await getMembership(group.id, userId);
  return serializeGroup(group, membership);
}
