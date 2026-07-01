import { PrismaClient, GroupType } from '@prisma/client';
import { randomBytes } from 'crypto';
import { DEV_ACCOUNTS } from '../src/constants/dev-users';
import { joinUserToSocietyGroups } from '../src/services/group.service';

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: 'Furniture', slug: 'furniture', icon: 'sofa', sortOrder: 1 },
  { name: 'Electronics', slug: 'electronics', icon: 'laptop', sortOrder: 2 },
  { name: 'Vehicles', slug: 'vehicles', icon: 'car', sortOrder: 3 },
  { name: 'Property', slug: 'property', icon: 'home', sortOrder: 4 },
  { name: 'Books', slug: 'books', icon: 'book', sortOrder: 5 },
  { name: 'Services', slug: 'services', icon: 'wrench', sortOrder: 6 },
  { name: 'Jobs', slug: 'jobs', icon: 'briefcase', sortOrder: 7 },
  { name: 'Fashion', slug: 'fashion', icon: 'shirt', sortOrder: 8 },
  { name: 'Appliances', slug: 'appliances', icon: 'microwave', sortOrder: 9 },
  { name: 'Pets', slug: 'pets', icon: 'paw', sortOrder: 10 },
  { name: 'Others', slug: 'others', icon: 'box', sortOrder: 11 },
];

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

async function seedCategories() {
  for (const category of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }
  console.log(`Seeded ${CATEGORIES.length} categories`);
}

async function seedDefaultSocietyGroups(societyId: string, createdById: string) {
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
  console.log(`Seeded ${DEFAULT_GROUPS.length} default groups`);
}

async function seedDemoUsers(societyId: string) {
  for (const account of DEV_ACCOUNTS) {
    const hasProfile = !!account.apartmentNumber;

    const user = await prisma.user.upsert({
      where: { supabaseUserId: account.supabaseUserId },
      update: {
        email: account.email,
        name: account.name,
        role: account.role,
        apartmentNumber: account.apartmentNumber || null,
        societyId: hasProfile ? societyId : null,
        isEmailVerified: true,
        deletedAt: null,
      },
      create: {
        supabaseUserId: account.supabaseUserId,
        email: account.email,
        name: account.name,
        role: account.role,
        apartmentNumber: account.apartmentNumber || null,
        societyId: hasProfile ? societyId : null,
        isEmailVerified: true,
      },
    });

    if (hasProfile) {
      await prisma.societyMember.upsert({
        where: {
          societyId_userId: { societyId, userId: user.id },
        },
        create: {
          societyId,
          userId: user.id,
          status: 'APPROVED',
          joinedAt: new Date(),
        },
        update: { status: 'APPROVED', joinedAt: new Date() },
      });
    }
  }

  console.log(`Seeded ${DEV_ACCOUNTS.length} demo users (password: Test1234!)`);
}

async function joinDemoUsersToGroups(societyId: string) {
  for (const account of DEV_ACCOUNTS) {
    if (!account.apartmentNumber) continue;
    const user = await prisma.user.findUnique({
      where: { supabaseUserId: account.supabaseUserId },
    });
    if (user) {
      await joinUserToSocietyGroups(user.id, societyId);
    }
  }
}

async function seedDemoSociety() {
  const society = await prisma.society.upsert({
    where: { slug: 'green-valley' },
    update: {},
    create: {
      name: 'Green Valley Society',
      slug: 'green-valley',
      description: 'A demo residential community',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'IN',
    },
  });

  await seedDemoUsers(society.id);

  const adminUser = await prisma.user.findUnique({
    where: { supabaseUserId: DEV_ACCOUNTS[0].supabaseUserId },
  });

  if (adminUser) {
    await seedDefaultSocietyGroups(society.id, adminUser.id);
    await joinDemoUsersToGroups(society.id);
  }

  console.log('Seeded demo society: Green Valley Society');
}

async function main() {
  await seedCategories();
  await seedDemoSociety();
  console.log('Seed completed');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
