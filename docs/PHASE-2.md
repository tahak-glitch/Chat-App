# Phase 2 — Authentication

## What Was Built

Full authentication stack integrating Supabase Auth on mobile with JWT-validated backend APIs.

### Backend

| File | Purpose |
|------|---------|
| `src/services/supabase.service.ts` | JWT verification, Supabase admin client |
| `src/services/auth.service.ts` | User sync, profile CRUD, soft delete |
| `src/middleware/authenticate.ts` | Bearer JWT middleware |
| `src/validators/auth.validator.ts` | Zod schemas for auth endpoints |
| `src/controllers/auth.controller.ts` | Auth request handlers |
| `src/routes/auth.routes.ts` | Auth API routes |
| `src/routes/society.routes.ts` | Public society list (profile setup) |
| `src/socket/index.ts` | Socket JWT authentication |

### API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/sync` | Bearer (Supabase JWT) | Create/update local user from Supabase |
| GET | `/auth/me` | Bearer | Get current user profile |
| PATCH | `/auth/profile` | Bearer | Update profile |
| PATCH | `/auth/status` | Bearer | Update online/offline status |
| DELETE | `/auth/account` | Bearer | Soft-delete account |
| GET | `/societies` | Public | List active societies |

### Mobile

| File | Purpose |
|------|---------|
| `services/auth.ts` | Email, Google, Apple, Phone OTP flows |
| `services/oauth.ts` | OAuth browser + Apple native sign-in |
| `services/storage.ts` | SecureStore session persistence |
| `services/society.ts` | Fetch societies for onboarding |
| `providers/AuthProvider.tsx` | Session restore, route guards |
| `hooks/useAuthActions.ts` | Auth action hook with error handling |
| `components/auth/*` | Social buttons, headers, dividers |
| `app/(auth)/login.tsx` | Full login screen |
| `app/(auth)/signup.tsx` | Full signup screen |
| `app/(auth)/forgot-password.tsx` | Password reset |
| `app/(auth)/verify-email.tsx` | Email verification prompt |
| `app/(auth)/phone-otp.tsx` | Phone OTP flow |
| `app/(auth)/complete-profile.tsx` | Society + apartment onboarding |

## Auth Flow

```
1. User signs in via Supabase (mobile)
2. Mobile stores session in SecureStore
3. Mobile calls POST /auth/sync with Supabase JWT
4. Backend verifies JWT → creates/fetches User in PostgreSQL
5. If profile incomplete → complete-profile screen
6. Socket connects with JWT → presence tracking
```

## Supabase Setup Required

1. Enable Email auth provider
2. Enable Google OAuth (add client ID/secret)
3. Enable Apple OAuth (iOS)
4. Enable Phone auth (configure SMS provider)
5. Set JWT secret in backend `.env` as `SUPABASE_JWT_SECRET`
6. Add redirect URL: `communex://` in Supabase Auth settings

## Environment Variables

Copy and configure:
- `backend/.env.example` → `backend/.env`
- `mobile/.env.example` → `mobile/.env`

## Next Phase

**Phase 3 — Chat System**: Real-time messaging, media upload, read receipts, typing indicators.
