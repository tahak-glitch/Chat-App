# Phase 1 — Folder Structure & Architecture

## App Name: **Communex**

> Community + Nexus — connecting residents within their society.

---

## What Was Built

Phase 1 establishes the complete foundation for a production-grade monorepo:

1. **Monorepo layout** with `mobile/`, `backend/`, and `docs/`
2. **PostgreSQL database schema** — 30+ tables via Prisma
3. **Backend skeleton** — Express server, Socket.io, middleware, config
4. **Mobile skeleton** — Expo Router, NativeWind, tab navigation, UI kit
5. **Shared TypeScript types** mirroring the database
6. **Architecture documentation**

---

## File Map

### Root

| File | Purpose |
|------|---------|
| `README.md` | Project overview and setup |
| `.gitignore` | Monorepo ignore rules |
| `docs/ARCHITECTURE.md` | System design, auth flow, scaling |
| `docs/DATABASE.md` | ER diagram, table summary, indexes |

### Backend (`/backend`)

| Path | Layer | Purpose |
|------|-------|---------|
| `package.json` | Config | Dependencies and scripts |
| `tsconfig.json` | Config | TypeScript compiler options |
| `.env.example` | Config | Environment variable template |
| `prisma/schema.prisma` | Data | **Full database schema** |
| `prisma/seed.ts` | Data | Category + default group seeder |
| `src/index.ts` | Entry | HTTP + Socket.io server bootstrap |
| `src/config/index.ts` | Infra | Typed environment config |
| `src/prisma/client.ts` | Infra | Prisma singleton |
| `src/middleware/auth.ts` | Infra | Rate limiting, RBAC helpers |
| `src/middleware/errorHandler.ts` | Infra | Global error handling, Zod validation |
| `src/routes/index.ts` | Transport | Route aggregator |
| `src/routes/health.routes.ts` | Transport | Health check endpoint |
| `src/socket/index.ts` | Transport | Socket.io connection manager |
| `src/utils/response.ts` | Utility | Standardized API responses |

### Mobile (`/mobile`)

| Path | Layer | Purpose |
|------|-------|---------|
| `app.config.ts` | Config | Expo app configuration |
| `package.json` | Config | Dependencies |
| `tailwind.config.js` | UI | Design tokens (MD3-inspired) |
| `metro.config.js` | Config | NativeWind integration |
| `types/index.ts` | Domain | **All shared TypeScript interfaces** |
| `store/index.ts` | State | Zustand stores (auth, theme, chat) |
| `services/api.ts` | Infra | REST API client |
| `services/supabase.ts` | Infra | Supabase client |
| `services/socket.ts` | Infra | Socket.io client |
| `utils/theme.ts` | UI | Light/dark theme system |
| `utils/format.ts` | Utility | Date, price, text formatters |
| `hooks/index.ts` | Application | Theme, debounce hooks |
| `components/ui/*` | Presentation | Reusable UI kit |
| `app/_layout.tsx` | Navigation | Root layout + React Query |
| `app/(auth)/*` | Screens | Auth flow placeholders |
| `app/(tabs)/*` | Screens | Main tab screens |

---

## Database Tables (30)

| Domain | Tables |
|--------|--------|
| **Auth** | `users`, `refresh_tokens` |
| **Society** | `societies`, `society_members` |
| **Groups** | `groups`, `group_members` |
| **Chat** | `chats`, `chat_participants`, `messages`, `message_receipts`, `typing_indicators`, `message_mentions`, `pinned_messages`, `archived_chats` |
| **Marketplace** | `categories`, `listings`, `listing_images`, `bookmarks`, `listing_likes` |
| **Group Features** | `announcements`, `polls`, `poll_options`, `poll_votes`, `events`, `event_attendees` |
| **Moderation** | `notifications`, `reports`, `blocked_users` |
| **Admin** | `audit_logs` |

---

## Next Phase Preview

**Phase 2 — Authentication** will implement:

- Supabase Auth integration (Google, Apple, Phone OTP, Email)
- JWT middleware on backend
- Login/signup screens with full UI
- Secure token storage (Expo SecureStore)
- User profile creation on first login
- Email verification and forgot password flows

---

## Quick Start

```bash
# Backend
cd backend && cp .env.example .env && npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev

# Mobile
cd mobile && cp .env.example .env && npm install
npx expo start
```
