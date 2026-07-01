import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response';
import { param } from '../utils/params';
import {
  listCategories,
  listListings,
  getListing,
  createListing,
  updateListing,
  deleteListing,
  getMyListings,
  getBookmarkedListings,
  toggleBookmark,
  toggleLike,
  reportListing,
  contactSeller,
  markListingSold,
} from '../services/listing.service';
import {
  createListingSchema,
  updateListingSchema,
  reportListingSchema,
  listListingsQuerySchema,
} from '../validators/listing.validator';

export const listCategoriesHandler = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const categories = await listCategories();
  sendSuccess(res, categories);
});

export const listListingsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const filters = listListingsQuerySchema.parse(req.query);
  const result = await listListings(req.user!.id, filters);
  sendSuccess(res, result.listings, 200, {
    page: result.page,
    limit: result.limit,
    hasMore: result.hasMore,
  });
});

export const getListingHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const listing = await getListing(param(req.params.listingId), req.user!.id);
  sendSuccess(res, listing);
});

export const createListingHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = createListingSchema.parse(req.body);
  const listing = await createListing(req.user!.id, input);
  sendCreated(res, listing);
});

export const updateListingHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = updateListingSchema.parse(req.body);
  const listing = await updateListing(param(req.params.listingId), req.user!.id, input);
  sendSuccess(res, listing);
});

export const deleteListingHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  await deleteListing(param(req.params.listingId), req.user!.id);
  sendNoContent(res);
});

export const myListingsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const listings = await getMyListings(req.user!.id);
  sendSuccess(res, listings);
});

export const bookmarkedListingsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const listings = await getBookmarkedListings(req.user!.id);
  sendSuccess(res, listings);
});

export const toggleBookmarkHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await toggleBookmark(param(req.params.listingId), req.user!.id);
  sendSuccess(res, result);
});

export const toggleLikeHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await toggleLike(param(req.params.listingId), req.user!.id);
  sendSuccess(res, result);
});

export const reportListingHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = reportListingSchema.parse(req.body);
  const report = await reportListing(
    param(req.params.listingId),
    req.user!.id,
    input.reason,
    input.description,
  );
  sendCreated(res, report);
});

export const contactSellerHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await contactSeller(param(req.params.listingId), req.user!.id);
  sendSuccess(res, result);
});

export const markSoldHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const listing = await markListingSold(param(req.params.listingId), req.user!.id);
  sendSuccess(res, listing);
});
