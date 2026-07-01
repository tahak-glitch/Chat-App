# Phase 6 — Notifications

## What Was Built

Push notifications (FCM), in-app notification feed, and per-category notification preferences.

### Backend

| File | Purpose |
|------|---------|
| `src/services/fcm.service.ts` | Firebase Admin SDK push delivery |
| `src/services/notification.service.ts` | Create, list, read, settings, triggers |
| `src/validators/notification.validator.ts` | Zod schemas |
| `src/controllers/notification.controller.ts` | HTTP handlers |
| `src/routes/notification.routes.ts` | API routes |

### Database

New `user_notification_settings` table with per-user toggles:

- `pushEnabled` — background push alerts
- `messagesEnabled` — chat messages and mentions
- `groupsEnabled` — polls, events, group activity
- `announcementsEnabled` — society/group announcements
- `marketplaceEnabled` — listing likes and inquiries

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/notifications` | Paginated notification feed |
| GET | `/notifications/unread-count` | Unread badge count |
| PATCH | `/notifications/:id/read` | Mark one as read |
| POST | `/notifications/read-all` | Mark all as read |
| DELETE | `/notifications/:id` | Delete notification |
| GET | `/notifications/settings` | Get preferences |
| PATCH | `/notifications/settings` | Update preferences |
| POST | `/notifications/register-token` | Register FCM/Expo push token |

### Notification Triggers

| Event | Type | Recipients |
|-------|------|------------|
| New chat message | `MESSAGE` | Chat participants (respects mute) |
| @mention in group | `GROUP_MENTION` | Mentioned user |
| New announcement | `ANNOUNCEMENT` | Group members |
| New poll | `POLL` | Group members |
| New event | `EVENT` | Group members |
| Listing liked | `LISTING_LIKE` | Seller |
| Contact seller | `LISTING_INQUIRY` | Seller |

### Real-Time

- Socket event `notification:new` emitted to `user:{userId}` room
- FCM push sent when user is offline and push is enabled

### Mobile

| File | Purpose |
|------|---------|
| `services/push.ts` | Expo push registration & listeners |
| `services/notifications.ts` | Notification API client |
| `hooks/useNotifications.ts` | React Query hooks |
| `providers/NotificationProvider.tsx` | Token registration, socket sync, deep links |
| `app/notifications/index.tsx` | Notification feed |
| `app/notifications/settings.tsx` | Preference toggles |
| `components/notifications/NotificationItem.tsx` | Feed row |

### Setup

**Backend** — add Firebase service account to `.env`:

```
FIREBASE_PROJECT_ID=...
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

**Mobile** — add `google-services.json` for Android FCM. Push registration runs automatically on login (physical device required).

Run migration after schema update:

```bash
cd backend && npx prisma db push
```

## Next Phase

**Phase 7 — Admin panel**: Society moderation, user management, report review, analytics dashboard.
