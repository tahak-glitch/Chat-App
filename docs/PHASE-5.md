# Phase 5 — Marketplace

## What Was Built

Society-scoped buy & sell marketplace with listings, search, filters, bookmarks, likes, and seller contact via chat.

### Backend

| File | Purpose |
|------|---------|
| `src/services/listing.service.ts` | Listings CRUD, search, filter, bookmark, like, report |
| `src/validators/listing.validator.ts` | Zod schemas |
| `src/controllers/listing.controller.ts` | HTTP handlers |
| `src/routes/listing.routes.ts` | API routes |

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/listings/categories` | List all categories |
| GET | `/listings` | Browse listings (filtered, paginated) |
| GET | `/listings/mine` | User's listings |
| GET | `/listings/bookmarks` | Bookmarked listings |
| POST | `/listings` | Create listing |
| GET | `/listings/:id` | Listing detail (+ view count) |
| PATCH | `/listings/:id` | Update listing |
| DELETE | `/listings/:id` | Remove listing |
| POST | `/listings/:id/bookmark` | Toggle bookmark |
| POST | `/listings/:id/like` | Toggle like |
| POST | `/listings/:id/report` | Report listing |
| POST | `/listings/:id/contact` | Open chat with seller |
| POST | `/listings/:id/sold` | Mark as sold |

### Query Filters

| Param | Description |
|-------|-------------|
| `categoryId` | Filter by category |
| `search` | Title/description search |
| `minPrice` / `maxPrice` | Price range |
| `condition` | Item condition |
| `sortBy` | `newest`, `price_asc`, `price_desc`, `nearest` |
| `latitude` / `longitude` | For nearby sort |
| `page` / `limit` | Pagination |

### Mobile

| File | Purpose |
|------|---------|
| `services/marketplace.ts` | Marketplace API client |
| `hooks/useMarketplace.ts` | React Query hooks |
| `components/marketplace/ListingCard.tsx` | Grid/list card |
| `components/marketplace/CategoryFilter.tsx` | Category chips |
| `components/marketplace/SortFilter.tsx` | Sort options |
| `app/(tabs)/marketplace.tsx` | Browse screen |
| `app/listing/[id].tsx` | Listing detail |
| `app/listing/create.tsx` | Create listing |
| `app/listing/mine.tsx` | My listings |
| `app/listing/bookmarks.tsx` | Saved listings |

### Categories (seeded)

Furniture, Electronics, Vehicles, Property, Books, Services, Jobs, Fashion, Appliances, Pets, Others

## Security

- All listings scoped to user's society
- Only seller can edit/delete their listings
- Block check on contact seller (via chat service)

## Next Phase

**Phase 6 — Notifications**: FCM push, in-app notification feed, notification preferences.
