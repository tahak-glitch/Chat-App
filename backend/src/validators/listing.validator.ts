import { z } from 'zod';

export const createListingSchema = z.object({
  categoryId: z.string().cuid(),
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(5000),
  price: z.number().positive().max(999_999_999),
  currency: z.string().length(3).optional(),
  condition: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR']).default('GOOD'),
  location: z.string().max(300).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  images: z.array(z.string().url()).min(1).max(10),
});

export const updateListingSchema = createListingSchema.partial().extend({
  status: z.enum(['ACTIVE', 'SOLD', 'RESERVED', 'REMOVED']).optional(),
});

export const reportListingSchema = z.object({
  reason: z.string().min(3).max(200),
  description: z.string().max(1000).optional(),
});

export const listListingsQuerySchema = z.object({
  categoryId: z.string().cuid().optional(),
  search: z.string().max(100).optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  condition: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR']).optional(),
  sortBy: z.enum(['newest', 'price_asc', 'price_desc', 'nearest']).optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
});

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
