import { Prisma } from '@prisma/client';
import prisma from '../prisma/client';
import { AppError } from '../middleware/errorHandler';
import { getOrCreateDirectChat } from './chat.service';
import {
  notifyListingLike,
  notifyListingInquiry,
} from './notification.service';
import type { CreateListingInput, UpdateListingInput } from '../validators/listing.validator';

const sellerPreview = {
  id: true,
  name: true,
  avatarUrl: true,
  apartmentNumber: true,
  phone: true,
  society: { select: { id: true, name: true } },
} as const;

const listingInclude = {
  images: { orderBy: { sortOrder: 'asc' as const } },
  category: true,
  seller: { select: sellerPreview },
  _count: { select: { likes: true } },
} satisfies Prisma.ListingInclude;

type ListingWithRelations = Prisma.ListingGetPayload<{ include: typeof listingInclude }>;

async function getUserSocietyId(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.societyId) {
    throw new AppError(400, 'Join a society to use the marketplace', 'NO_SOCIETY');
  }
  return user.societyId;
}

async function enrichListing(
  listing: ListingWithRelations,
  userId?: string,
): Promise<Record<string, unknown>> {
  let isBookmarked = false;
  let isLiked = false;

  if (userId) {
    const [bookmark, like] = await Promise.all([
      prisma.bookmark.findUnique({
        where: { userId_listingId: { userId, listingId: listing.id } },
      }),
      prisma.listingLike.findUnique({
        where: { userId_listingId: { userId, listingId: listing.id } },
      }),
    ]);
    isBookmarked = !!bookmark;
    isLiked = !!like;
  }

  return {
    id: listing.id,
    societyId: listing.societyId,
    sellerId: listing.sellerId,
    categoryId: listing.categoryId,
    title: listing.title,
    description: listing.description,
    price: Number(listing.price),
    currency: listing.currency,
    condition: listing.condition,
    location: listing.location,
    latitude: listing.latitude,
    longitude: listing.longitude,
    status: listing.status,
    views: listing.views,
    images: listing.images,
    category: listing.category,
    seller: listing.seller,
    likesCount: listing._count.likes,
    isBookmarked,
    isLiked,
    createdAt: listing.createdAt.toISOString(),
    updatedAt: listing.updatedAt.toISOString(),
  };
}

function buildOrderBy(sortBy?: string): Prisma.ListingOrderByWithRelationInput {
  switch (sortBy) {
    case 'price_asc':
      return { price: 'asc' };
    case 'price_desc':
      return { price: 'desc' };
    default:
      return { createdAt: 'desc' };
  }
}

export async function listCategories() {
  return prisma.category.findMany({ orderBy: { sortOrder: 'asc' } });
}

export async function listListings(
  userId: string,
  filters: {
    categoryId?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    condition?: string;
    sortBy?: string;
    latitude?: number;
    longitude?: number;
    page?: number;
    limit?: number;
  },
) {
  const societyId = await getUserSocietyId(userId);
  const page = filters.page ?? 1;
  const limit = Math.min(filters.limit ?? 20, 50);
  const skip = (page - 1) * limit;

  const where: Prisma.ListingWhereInput = {
    societyId,
    status: 'ACTIVE',
    ...(filters.categoryId && { categoryId: filters.categoryId }),
    ...(filters.condition && { condition: filters.condition as never }),
    ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
      ? {
          price: {
            ...(filters.minPrice !== undefined && { gte: filters.minPrice }),
            ...(filters.maxPrice !== undefined && { lte: filters.maxPrice }),
          },
        }
      : {}),
    ...(filters.search
      ? {
          OR: [
            { title: { contains: filters.search, mode: 'insensitive' } },
            { description: { contains: filters.search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  let listings = await prisma.listing.findMany({
    where,
    include: listingInclude,
    orderBy: buildOrderBy(filters.sortBy),
    skip,
    take: limit + 1,
  });

  if (filters.sortBy === 'nearest' && filters.latitude && filters.longitude) {
    listings = listings
      .map((l) => ({
        listing: l,
        distance:
          l.latitude && l.longitude
            ? haversineDistance(filters.latitude!, filters.longitude!, l.latitude, l.longitude)
            : Infinity,
      }))
      .sort((a, b) => a.distance - b.distance)
      .map((x) => x.listing);
  }

  const hasMore = listings.length > limit;
  const items = hasMore ? listings.slice(0, limit) : listings;

  const enriched = await Promise.all(items.map((l) => enrichListing(l, userId)));

  return { listings: enriched, page, limit, hasMore };
}

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function getListing(listingId: string, userId: string, incrementView = true) {
  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    include: listingInclude,
  });

  if (!listing) throw new AppError(404, 'Listing not found', 'NOT_FOUND');

  const userSocietyId = await getUserSocietyId(userId);
  if (listing.societyId !== userSocietyId) {
    throw new AppError(403, 'Listing not in your society', 'FORBIDDEN');
  }

  if (incrementView && listing.sellerId !== userId) {
    await prisma.listing.update({
      where: { id: listingId },
      data: { views: { increment: 1 } },
    });
    listing.views += 1;
  }

  return enrichListing(listing, userId);
}

export async function createListing(userId: string, input: CreateListingInput) {
  const societyId = await getUserSocietyId(userId);

  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  if (!category) throw new AppError(400, 'Invalid category', 'INVALID_CATEGORY');

  const listing = await prisma.listing.create({
    data: {
      societyId,
      sellerId: userId,
      categoryId: input.categoryId,
      title: input.title,
      description: input.description,
      price: input.price,
      currency: input.currency ?? 'INR',
      condition: input.condition,
      location: input.location,
      latitude: input.latitude,
      longitude: input.longitude,
      images: {
        create: input.images.map((url, i) => ({ url, sortOrder: i })),
      },
    },
    include: listingInclude,
  });

  return enrichListing(listing, userId);
}

export async function updateListing(
  listingId: string,
  userId: string,
  input: UpdateListingInput,
) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) throw new AppError(404, 'Listing not found', 'NOT_FOUND');
  if (listing.sellerId !== userId) {
    throw new AppError(403, 'Not your listing', 'FORBIDDEN');
  }

  const { images, ...data } = input;

  const updated = await prisma.$transaction(async (tx) => {
    if (images) {
      await tx.listingImage.deleteMany({ where: { listingId } });
      await tx.listingImage.createMany({
        data: images.map((url, i) => ({ listingId, url, sortOrder: i })),
      });
    }

    return tx.listing.update({
      where: { id: listingId },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.currency !== undefined && { currency: data.currency }),
        ...(data.condition !== undefined && { condition: data.condition }),
        ...(data.location !== undefined && { location: data.location }),
        ...(data.latitude !== undefined && { latitude: data.latitude }),
        ...(data.longitude !== undefined && { longitude: data.longitude }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
        ...(data.status !== undefined && { status: data.status }),
      },
      include: listingInclude,
    });
  });

  return enrichListing(updated, userId);
}

export async function deleteListing(listingId: string, userId: string) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) throw new AppError(404, 'Listing not found', 'NOT_FOUND');
  if (listing.sellerId !== userId) {
    throw new AppError(403, 'Not your listing', 'FORBIDDEN');
  }

  await prisma.listing.update({
    where: { id: listingId },
    data: { status: 'REMOVED' },
  });
}

export async function getMyListings(userId: string) {
  const listings = await prisma.listing.findMany({
    where: { sellerId: userId, status: { not: 'REMOVED' } },
    include: listingInclude,
    orderBy: { createdAt: 'desc' },
  });

  return Promise.all(listings.map((l) => enrichListing(l, userId)));
}

export async function getBookmarkedListings(userId: string) {
  const bookmarks = await prisma.bookmark.findMany({
    where: { userId },
    include: {
      listing: {
        include: listingInclude,
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return Promise.all(
    bookmarks
      .filter((b) => b.listing.status === 'ACTIVE')
      .map((b) => enrichListing(b.listing, userId)),
  );
}

export async function toggleBookmark(listingId: string, userId: string) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) throw new AppError(404, 'Listing not found', 'NOT_FOUND');

  const existing = await prisma.bookmark.findUnique({
    where: { userId_listingId: { userId, listingId } },
  });

  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } });
    return { bookmarked: false };
  }

  await prisma.bookmark.create({ data: { userId, listingId } });
  return { bookmarked: true };
}

export async function toggleLike(listingId: string, userId: string) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) throw new AppError(404, 'Listing not found', 'NOT_FOUND');

  const existing = await prisma.listingLike.findUnique({
    where: { userId_listingId: { userId, listingId } },
  });

  if (existing) {
    await prisma.listingLike.delete({ where: { id: existing.id } });
    const count = await prisma.listingLike.count({ where: { listingId } });
    return { liked: false, likesCount: count };
  }

  await prisma.listingLike.create({ data: { userId, listingId } });
  const count = await prisma.listingLike.count({ where: { listingId } });

  notifyListingLike(listing, userId).catch(console.error);

  return { liked: true, likesCount: count };
}

export async function reportListing(
  listingId: string,
  userId: string,
  reason: string,
  description?: string,
) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) throw new AppError(404, 'Listing not found', 'NOT_FOUND');

  return prisma.report.create({
    data: {
      reporterId: userId,
      type: 'LISTING',
      reportedListingId: listingId,
      reason,
      description,
    },
  });
}

export async function contactSeller(listingId: string, userId: string) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) throw new AppError(404, 'Listing not found', 'NOT_FOUND');

  if (listing.sellerId === userId) {
    throw new AppError(400, 'Cannot contact yourself', 'INVALID_ACTION');
  }

  const chat = await getOrCreateDirectChat(userId, listing.sellerId);

  notifyListingInquiry(listing, userId).catch(console.error);

  return { chatId: chat.id, listingId: listing.id, listingTitle: listing.title };
}

export async function markListingSold(listingId: string, userId: string) {
  return updateListing(listingId, userId, { status: 'SOLD' });
}
