import { Prisma, ReportStatus, UserRole } from '@prisma/client';
import prisma from '../prisma/client';
import { AppError } from '../middleware/errorHandler';
import { joinUserToSocietyGroups } from './group.service';
import { createNotification } from './notification.service';

const userPreview = {
  id: true,
  name: true,
  email: true,
  avatarUrl: true,
  apartmentNumber: true,
  role: true,
} as const;

interface AdminActor {
  id: string;
  role: string;
  societyId?: string | null;
}

async function getAdminScope(actor: AdminActor) {
  if (actor.role === 'SUPER_ADMIN') {
    return { societyId: null as string | null };
  }
  if (actor.role === 'ADMIN' && actor.societyId) {
    return { societyId: actor.societyId };
  }
  throw new AppError(403, 'Admin access required', 'FORBIDDEN');
}

function societyUserFilter(societyId: string | null): Prisma.UserWhereInput {
  if (!societyId) return { deletedAt: null };
  return { societyId, deletedAt: null };
}

function societyReportFilter(societyId: string | null): Prisma.ReportWhereInput {
  if (!societyId) return {};
  return {
    OR: [
      { reportedListing: { societyId } },
      { reportedUserId: { not: null }, reporter: { societyId } },
      { reporter: { societyId } },
    ],
  };
}

export async function logAudit(
  userId: string,
  action: string,
  entityType: string,
  entityId: string,
  metadata?: Record<string, unknown>,
  ipAddress?: string,
) {
  await prisma.auditLog.create({
    data: {
      userId,
      action,
      entityType,
      entityId,
      metadata: (metadata ?? Prisma.JsonNull) as Prisma.InputJsonValue,
      ipAddress,
    },
  });
}

export async function getDashboardStats(actor: AdminActor) {
  const { societyId } = await getAdminScope(actor);
  const userWhere = societyUserFilter(societyId);
  const reportWhere = {
    ...societyReportFilter(societyId),
    status: { in: ['PENDING', 'UNDER_REVIEW'] as ReportStatus[] },
  };

  const [
    totalUsers,
    activeListings,
    pendingReports,
    pendingMembers,
    totalGroups,
    recentReports,
  ] = await Promise.all([
    prisma.user.count({ where: userWhere }),
    prisma.listing.count({
      where: {
        status: 'ACTIVE',
        ...(societyId ? { societyId } : {}),
      },
    }),
    prisma.report.count({ where: reportWhere }),
    prisma.societyMember.count({
      where: {
        status: 'PENDING',
        ...(societyId ? { societyId } : {}),
      },
    }),
    prisma.group.count({
      where: societyId ? { societyId } : {},
    }),
    prisma.report.count({
      where: {
        ...societyReportFilter(societyId),
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  return {
    totalUsers,
    activeListings,
    pendingReports,
    pendingMembers,
    totalGroups,
    reportsThisWeek: recentReports,
    scope: societyId ? 'society' : 'platform',
  };
}

function serializeReport(report: {
  id: string;
  type: string;
  reason: string;
  description: string | null;
  status: string;
  resolution: string | null;
  createdAt: Date;
  reviewedAt: Date | null;
  reporter: { id: string; name: string; avatarUrl: string | null };
  reviewedBy: { id: string; name: string } | null;
  reportedListing: {
    id: string;
    title: string;
    status: string;
    seller: { id: string; name: string };
  } | null;
  reportedUserId: string | null;
  reportedMessageId: string | null;
}) {
  return {
    id: report.id,
    type: report.type,
    reason: report.reason,
    description: report.description,
    status: report.status,
    resolution: report.resolution,
    createdAt: report.createdAt.toISOString(),
    reviewedAt: report.reviewedAt?.toISOString() ?? null,
    reporter: report.reporter,
    reviewedBy: report.reviewedBy,
    reportedListing: report.reportedListing,
    reportedUserId: report.reportedUserId,
    reportedMessageId: report.reportedMessageId,
  };
}

const reportInclude = {
  reporter: { select: userPreview },
  reviewedBy: { select: { id: true, name: true } },
  reportedListing: {
    select: {
      id: true,
      title: true,
      status: true,
      seller: { select: { id: true, name: true } },
    },
  },
} as const;

export async function listReports(
  actor: AdminActor,
  options: {
    page?: number;
    limit?: number;
    status?: ReportStatus;
    type?: string;
  } = {},
) {
  const { societyId } = await getAdminScope(actor);
  const page = options.page ?? 1;
  const limit = Math.min(options.limit ?? 20, 50);
  const skip = (page - 1) * limit;

  const where: Prisma.ReportWhereInput = {
    ...societyReportFilter(societyId),
    ...(options.status && { status: options.status }),
    ...(options.type && { type: options.type as Prisma.EnumReportTypeFilter }),
  };

  const [reports, total] = await Promise.all([
    prisma.report.findMany({
      where,
      include: reportInclude,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.report.count({ where }),
  ]);

  return {
    reports: reports.map(serializeReport),
    page,
    limit,
    total,
    hasMore: skip + reports.length < total,
  };
}

export async function getReport(reportId: string, actor: AdminActor) {
  const { societyId } = await getAdminScope(actor);

  const report = await prisma.report.findFirst({
    where: { id: reportId, ...societyReportFilter(societyId) },
    include: reportInclude,
  });

  if (!report) {
    throw new AppError(404, 'Report not found', 'NOT_FOUND');
  }

  return serializeReport(report);
}

export async function reviewReport(
  reportId: string,
  actor: AdminActor,
  input: {
    status: ReportStatus;
    resolution?: string;
    removeListing?: boolean;
  },
  ipAddress?: string,
) {
  const { societyId } = await getAdminScope(actor);

  const report = await prisma.report.findFirst({
    where: { id: reportId, ...societyReportFilter(societyId) },
    include: { reportedListing: true },
  });

  if (!report) {
    throw new AppError(404, 'Report not found', 'NOT_FOUND');
  }

  const updated = await prisma.report.update({
    where: { id: reportId },
    data: {
      status: input.status,
      resolution: input.resolution,
      reviewedById: actor.id,
      reviewedAt: new Date(),
    },
    include: reportInclude,
  });

  if (input.removeListing && report.reportedListingId) {
    await prisma.listing.update({
      where: { id: report.reportedListingId },
      data: { status: 'REMOVED' },
    });
  }

  if (report.reporterId) {
    createNotification({
      userId: report.reporterId,
      type: 'SYSTEM',
      title: 'Report update',
      body: `Your report has been ${input.status.toLowerCase().replace('_', ' ')}`,
      data: { reportId },
    }).catch(console.error);
  }

  await logAudit(
    actor.id,
    'REPORT_REVIEW',
    'report',
    reportId,
    { status: input.status, removeListing: input.removeListing },
    ipAddress,
  );

  return serializeReport(updated);
}

export async function listUsers(
  actor: AdminActor,
  options: {
    page?: number;
    limit?: number;
    search?: string;
    role?: UserRole;
  } = {},
) {
  const { societyId } = await getAdminScope(actor);
  const page = options.page ?? 1;
  const limit = Math.min(options.limit ?? 20, 50);
  const skip = (page - 1) * limit;

  const where: Prisma.UserWhereInput = {
    ...societyUserFilter(societyId),
    ...(options.role && { role: options.role }),
    ...(options.search && {
      OR: [
        { name: { contains: options.search, mode: 'insensitive' } },
        { email: { contains: options.search, mode: 'insensitive' } },
        { apartmentNumber: { contains: options.search, mode: 'insensitive' } },
      ],
    }),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        ...userPreview,
        phone: true,
        status: true,
        societyId: true,
        createdAt: true,
        deletedAt: true,
        society: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users: users.map((u) => ({
      ...u,
      createdAt: u.createdAt.toISOString(),
      isSuspended: !!u.deletedAt,
      deletedAt: u.deletedAt?.toISOString() ?? null,
    })),
    page,
    limit,
    total,
    hasMore: skip + users.length < total,
  };
}

export async function updateUserAdmin(
  targetUserId: string,
  actor: AdminActor,
  input: { role?: UserRole; suspend?: boolean },
  ipAddress?: string,
) {
  const { societyId } = await getAdminScope(actor);

  const target = await prisma.user.findFirst({
    where: {
      id: targetUserId,
      ...(societyId ? { societyId } : {}),
    },
  });

  if (!target) {
    throw new AppError(404, 'User not found', 'NOT_FOUND');
  }

  if (target.role === 'SUPER_ADMIN' && actor.role !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Cannot modify super admin', 'FORBIDDEN');
  }

  if (input.role) {
    if (actor.role === 'ADMIN' && !['USER', 'MODERATOR'].includes(input.role)) {
      throw new AppError(403, 'Society admin can only assign USER or MODERATOR roles', 'FORBIDDEN');
    }
    if (actor.role !== 'SUPER_ADMIN' && input.role === 'ADMIN') {
      throw new AppError(403, 'Only super admin can assign ADMIN role', 'FORBIDDEN');
    }
  }

  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: {
      ...(input.role && { role: input.role }),
      ...(input.suspend === true && { deletedAt: new Date(), status: 'OFFLINE' }),
      ...(input.suspend === false && { deletedAt: null }),
    },
    select: {
      ...userPreview,
      status: true,
      societyId: true,
      createdAt: true,
      deletedAt: true,
    },
  });

  await logAudit(
    actor.id,
    input.suspend ? 'USER_SUSPEND' : input.role ? 'USER_ROLE_CHANGE' : 'USER_UPDATE',
    'user',
    targetUserId,
    input as Record<string, unknown>,
    ipAddress,
  );

  return {
    ...updated,
    createdAt: updated.createdAt.toISOString(),
    isSuspended: !!updated.deletedAt,
    deletedAt: updated.deletedAt?.toISOString() ?? null,
  };
}

export async function listPendingMembers(actor: AdminActor) {
  const { societyId } = await getAdminScope(actor);

  const members = await prisma.societyMember.findMany({
    where: {
      status: 'PENDING',
      ...(societyId ? { societyId } : {}),
    },
    include: {
      user: { select: userPreview },
      society: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return members.map((m) => ({
    id: m.id,
    societyId: m.societyId,
    userId: m.userId,
    status: m.status,
    createdAt: m.createdAt.toISOString(),
    user: m.user,
    society: m.society,
  }));
}

export async function approveMember(memberId: string, actor: AdminActor, ipAddress?: string) {
  const { societyId } = await getAdminScope(actor);

  const member = await prisma.societyMember.findFirst({
    where: {
      id: memberId,
      status: 'PENDING',
      ...(societyId ? { societyId } : {}),
    },
  });

  if (!member) {
    throw new AppError(404, 'Pending member not found', 'NOT_FOUND');
  }

  await prisma.societyMember.update({
    where: { id: memberId },
    data: { status: 'APPROVED', joinedAt: new Date() },
  });

  await joinUserToSocietyGroups(member.userId, member.societyId);

  createNotification({
    userId: member.userId,
    type: 'SYSTEM',
    title: 'Membership approved',
    body: 'Your society membership has been approved. Welcome!',
    data: { societyId: member.societyId },
  }).catch(console.error);

  await logAudit(actor.id, 'MEMBER_APPROVE', 'society_member', memberId, {}, ipAddress);

  return { approved: true, userId: member.userId };
}

export async function rejectMember(memberId: string, actor: AdminActor, ipAddress?: string) {
  const { societyId } = await getAdminScope(actor);

  const member = await prisma.societyMember.findFirst({
    where: {
      id: memberId,
      status: 'PENDING',
      ...(societyId ? { societyId } : {}),
    },
  });

  if (!member) {
    throw new AppError(404, 'Pending member not found', 'NOT_FOUND');
  }

  await prisma.$transaction([
    prisma.societyMember.update({
      where: { id: memberId },
      data: { status: 'REJECTED' },
    }),
    prisma.user.update({
      where: { id: member.userId },
      data: { societyId: null },
    }),
  ]);

  await logAudit(actor.id, 'MEMBER_REJECT', 'society_member', memberId, {}, ipAddress);

  return { rejected: true, userId: member.userId };
}

export async function listSocieties(actor: AdminActor) {
  if (actor.role !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Super admin access required', 'FORBIDDEN');
  }

  const societies = await prisma.society.findMany({
    include: {
      _count: { select: { users: true, groups: true, listings: true } },
    },
    orderBy: { name: 'asc' },
  });

  return societies.map((s) => ({
    id: s.id,
    name: s.name,
    slug: s.slug,
    city: s.city,
    isActive: s.isActive,
    userCount: s._count.users,
    groupCount: s._count.groups,
    listingCount: s._count.listings,
    createdAt: s.createdAt.toISOString(),
  }));
}

export async function updateSociety(
  societyId: string,
  actor: AdminActor,
  input: { isActive?: boolean; name?: string; description?: string },
  ipAddress?: string,
) {
  if (actor.role !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Super admin access required', 'FORBIDDEN');
  }

  const society = await prisma.society.update({
    where: { id: societyId },
    data: input,
  });

  await logAudit(actor.id, 'SOCIETY_UPDATE', 'society', societyId, input, ipAddress);

  return {
    ...society,
    createdAt: society.createdAt.toISOString(),
    updatedAt: society.updatedAt.toISOString(),
  };
}

export async function listAuditLogs(
  actor: AdminActor,
  options: { page?: number; limit?: number; entityType?: string } = {},
) {
  const { societyId } = await getAdminScope(actor);
  const page = options.page ?? 1;
  const limit = Math.min(options.limit ?? 20, 50);
  const skip = (page - 1) * limit;

  const where: Prisma.AuditLogWhereInput = {
    ...(options.entityType && { entityType: options.entityType }),
    ...(societyId && {
      user: { societyId },
    }),
  };

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return {
    logs: logs.map((l) => ({
      id: l.id,
      action: l.action,
      entityType: l.entityType,
      entityId: l.entityId,
      metadata: l.metadata,
      createdAt: l.createdAt.toISOString(),
      user: l.user,
    })),
    page,
    limit,
    total,
    hasMore: skip + logs.length < total,
  };
}

export async function removeListingAdmin(
  listingId: string,
  actor: AdminActor,
  ipAddress?: string,
) {
  const { societyId } = await getAdminScope(actor);

  const listing = await prisma.listing.findFirst({
    where: {
      id: listingId,
      ...(societyId ? { societyId } : {}),
    },
  });

  if (!listing) {
    throw new AppError(404, 'Listing not found', 'NOT_FOUND');
  }

  await prisma.listing.update({
    where: { id: listingId },
    data: { status: 'REMOVED' },
  });

  await logAudit(actor.id, 'LISTING_REMOVE', 'listing', listingId, {}, ipAddress);

  return { removed: true };
}
