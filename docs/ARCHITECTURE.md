# Communex — System Architecture

## Overview

Communex follows **Clean Architecture** with clear separation between presentation, application, domain, and infrastructure layers. The mobile app and backend share TypeScript types via a common contract pattern.

```
┌─────────────────────────────────────────────────────────────┐
│                     MOBILE (Expo RN)                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ Screens  │→ │  Hooks   │→ │ Services │→ │   API    │  │
│  └──────────┘  └──────────┘  └──────────┘  └────┬─────┘  │
│  ┌──────────┐  ┌──────────┐                     │         │
│  │Components│  │  Store   │←────────────────────┘         │
│  └──────────┘  └──────────┘                               │
└────────────────────────────┬────────────────────────────────┘
                             │ REST + WebSocket
┌────────────────────────────▼────────────────────────────────┐
│                     BACKEND (Node.js)                       │
│  ┌──────────┐  ┌──────────────┐  ┌──────────┐  ┌──────────┐ │
│  │  Routes  │→ │ Controllers  │→ │ Services │→ │  Prisma  │ │
│  └──────────┘  └──────────────┘  └──────────┘  └────┬─────┘ │
│  ┌──────────┐                                       │       │
│  │ Socket.io│←──────────────────────────────────────┘       │
│  └──────────┘                                               │
└────────────────────────────┬────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        ▼                    ▼                    ▼
   PostgreSQL          Supabase Auth         Supabase Storage
                             │
                        Firebase FCM
```

## Layer Responsibilities

### Mobile App (`/mobile`)

| Layer | Path | Responsibility |
|-------|------|----------------|
| Presentation | `/app`, `/screens`, `/components` | UI rendering, user interaction |
| Navigation | `/navigation` | Route definitions, deep linking |
| Application | `/hooks`, `/store` | State management, business orchestration |
| Infrastructure | `/services` | API clients, Socket.io, storage |
| Domain | `/types` | Shared TypeScript interfaces |
| Utilities | `/utils` | Helpers, formatters, validators |

### Backend (`/backend`)

| Layer | Path | Responsibility |
|-------|------|----------------|
| Transport | `/src/routes`, `/src/socket` | HTTP & WebSocket entry points |
| Application | `/src/controllers` | Request/response handling, validation |
| Domain | `/src/services` | Business logic, authorization |
| Infrastructure | `/src/prisma`, `/src/middleware` | Data access, cross-cutting concerns |

## Authentication Flow

```
Mobile App                    Supabase Auth              Backend API
    │                              │                         │
    │── signIn (Google/Apple/OTP) ─►│                         │
    │◄── JWT + Refresh Token ──────│                         │
    │                              │                         │
    │── API Request (Bearer JWT) ──────────────────────────►│
    │                              │                         │
    │                              │    Verify JWT via       │
    │                              │◄── Supabase JWKS ───────│
    │◄── Response ─────────────────────────────────────────│
```

1. User authenticates via Supabase (Google, Apple, Phone OTP, Email).
2. Mobile stores session tokens securely (Expo SecureStore).
3. Every API request includes `Authorization: Bearer <token>`.
4. Backend middleware validates JWT against Supabase JWKS.
5. Backend maps `supabaseUserId` → local `User` record.

## Real-Time Messaging Architecture

```
Client A                    Socket.io Server                 Client B
   │                              │                            │
   │── join:chat:{chatId} ───────►│                            │
   │                              │◄── join:chat:{chatId} ─────│
   │── message:send ─────────────►│                            │
   │                              │── message:new ────────────►│
   │◄── message:delivered ────────│                            │
   │                              │◄── message:read ───────────│
   │◄── message:read ─────────────│                            │
   │── typing:start ─────────────►│── typing:indicator ───────►│
```

### Message Lifecycle

1. **SENT** — Persisted to DB, emitted to sender.
2. **DELIVERED** — Recipient socket acknowledges receipt.
3. **READ** — Recipient opens chat / scrolls to message.

### E2E-Ready Design

- Messages store `contentEncrypted` + `encryptionKeyId` fields (nullable).
- Client-side encryption layer can be added without schema changes.
- Server stores ciphertext only when E2E is enabled.

## Society & Group Model

```
Society (Green Valley)
  ├── Group: Residents
  ├── Group: Committee
  ├── Group: Security
  ├── Group: Maintenance
  ├── Group: Events
  ├── Group: Buy/Sell
  └── Group: Announcements
```

- Users belong to **one society** (primary residence).
- Users join **multiple groups** within their society.
- Each group has its own chat, announcements, polls, and events.
- Marketplace is scoped to the society.

## Role-Based Access Control

| Role | Scope | Permissions |
|------|-------|-------------|
| `USER` | Global | Chat, join groups, create listings |
| `MODERATOR` | Group | Pin messages, remove members, mute |
| `ADMIN` | Group/Society | Manage groups, approve members |
| `SUPER_ADMIN` | Platform | Admin panel, all societies |

## File Upload Flow

```
Mobile → Presigned URL (Backend) → Supabase Storage → URL stored in DB
```

1. Client requests upload URL from backend.
2. Backend generates Supabase signed upload URL with size/type validation.
3. Client uploads directly to Supabase Storage.
4. Client sends message/listing with media URL to backend.

## Security Measures

- JWT validation on every protected route.
- Rate limiting (100 req/min per IP, 30 msg/min per user).
- Input validation via Zod schemas.
- SQL injection prevention via Prisma parameterized queries.
- CORS whitelist for mobile app origins.
- Helmet.js security headers.
- File type whitelist for uploads.
- RBAC middleware for admin routes.

## Scalability Considerations

- Socket.io with Redis adapter for horizontal scaling.
- PostgreSQL connection pooling via PgBouncer.
- React Query caching reduces API calls.
- Pagination on all list endpoints (cursor-based).
- Media served via Supabase CDN.
- Background jobs (BullMQ) for notifications and analytics.

## Environment Variables

See `backend/.env.example` and `mobile/.env.example` for required configuration.
