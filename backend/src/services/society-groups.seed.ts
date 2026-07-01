import { randomBytes } from 'crypto';
import { GroupType } from '@prisma/client';
import prisma from '../prisma/client';

const DEFAULT_GROUPS: { name: string; slug: string; type: GroupType }[] = [
  { name: 'Residents', slug: 'residents', type: 'RESIDENTS' },
  { name: 'Committee', slug: 'committee', type: 'COMMITTEE' },
  { name: 'Security', slug: 'security', type: 'SECURITY' },
  { name: 'Maintenance', slug: 'maintenance', type: 'MAINTENANCE' },
  { name: 'Events', slug: 'events', type: 'EVENTS' },
  { name: 'Buy/Sell', slug: 'buy-sell', type: 'BUY_SELL' },
  { name: 'Announcements', slug: 'announcements', type: 'ANNOUNCEMENTS' },
];

function generateInviteCode(): string {
  return randomBytes(6).toString('hex');
}

export async function seedDefaultSocietyGroups(societyId: string, createdById: string) {
  for (const group of DEFAULT_GROUPS) {
    await prisma.group.upsert({
      where: { societyId_slug: { societyId, slug: group.slug } },
      update: {},
      create: {
        societyId,
        name: group.name,
        slug: group.slug,
        type: group.type,
        inviteCode: generateInviteCode(),
        createdById,
        chat: { create: { type: 'GROUP', societyId } },
      },
    });
  }
}
