# Communex

**Communex** (Community + Nexus) is a production-ready mobile platform combining private messaging, society-based community groups, and a localized marketplace — built for residential societies and gated communities.

## Modules

| Module | Description |
|--------|-------------|
| **Chat** | Real-time 1:1 messaging with media, receipts, and E2E-ready architecture |
| **Societies** | Private group communities per residential society |
| **Marketplace** | Society-scoped buy & sell listings |

## Tech Stack

- **Web**: React, Vite, TypeScript, Tailwind CSS, React Router, React Query
- **Mobile** (legacy): React Native (Expo) — use `web/` for local development
- **Backend**: Node.js, Express, Socket.io, Prisma
- **Database**: PostgreSQL
- **Auth**: Supabase Auth
- **Storage**: Supabase Storage
- **Push**: Firebase Cloud Messaging

## Project Structure

```
communex/
├── web/             # React web app (local dev)
├── mobile/          # Expo React Native app (legacy)
├── backend/         # Node.js API + Socket.io
└── docs/            # Architecture & API documentation
```

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Supabase project
- Firebase project (FCM, optional for push)

### Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma db push
npm run db:seed   # optional demo data
npm run dev
```

### Web (recommended for local development)

Runs in your browser at **http://localhost:5173** — no Expo or simulator required.

```bash
cd web
cp .env.example .env   # add Supabase URL + anon key
npm install
npm run dev
```

**Demo login** (development only — run `npm run db:seed` in backend first):

| Account | Email | Password |
|---------|-------|----------|
| Admin | `admin@communex.test` | `Test1234!` | Opens **Admin Panel** at `/admin` |
| Resident | `user@communex.test` | `Test1234!` |
| New user (onboarding) | `new@communex.test` | `Test1234!` |

### Mobile (Expo — legacy)

```bash
cd mobile
cp .env.example .env
npm install
npx expo start
```

## Development Phases

| Phase | Status | Scope |
|-------|--------|-------|
| 1 | ✅ | Folder structure, architecture, database schema |
| 2 | ✅ | Authentication |
| 3 | ✅ | Chat system |
| 4 | ✅ | Society groups |
| 5 | ✅ | Marketplace |
| 6 | ✅ | Notifications |
| 7 | ✅ | Admin panel |
| 8 | ✅ | UI polish |

## License

Proprietary — All rights reserved.
# Chat-App
