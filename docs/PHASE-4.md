# Phase 4 — Society Groups

## What Was Built

Full society group system with default community channels, group chat integration, announcements, polls, events, member management, and invite flows.

### Backend

| File | Purpose |
|------|---------|
| `src/services/group.service.ts` | Groups, members, announcements, polls, events, pins |
| `src/services/society-groups.seed.ts` | Default society group templates |
| `src/validators/group.validator.ts` | Zod validation schemas |
| `src/controllers/group.controller.ts` | HTTP handlers |
| `src/routes/group.routes.ts` | API routes |

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/groups` | List society groups (auto-joins defaults) |
| POST | `/groups` | Create custom group |
| POST | `/groups/join` | Join by invite code |
| GET | `/groups/:groupId` | Group details |
| POST | `/groups/:groupId/join` | Join group |
| POST | `/groups/:groupId/leave` | Leave group |
| POST/DELETE | `/groups/:groupId/mute` | Mute/unmute notifications |
| GET | `/groups/:groupId/members` | List members |
| GET | `/groups/:groupId/invite` | Invite link + QR data |
| PATCH | `/groups/:groupId/members/:userId/role` | Update role |
| DELETE | `/groups/:groupId/members/:userId` | Remove member |
| GET/POST | `/groups/:groupId/announcements` | Announcements |
| GET/POST | `/groups/:groupId/polls` | Polls |
| POST | `/groups/polls/:pollId/vote` | Vote on poll |
| GET/POST | `/groups/:groupId/events` | Events |
| POST | `/groups/events/:eventId/rsvp` | RSVP to event |
| GET/POST/DELETE | `/groups/:groupId/pin` | Pin/unpin messages |

### Default Society Groups

Auto-created per society:
- Residents, Committee, Security, Maintenance, Events, Buy/Sell, Announcements

Each group gets a linked **GROUP** chat for real-time messaging.

### Mobile

| File | Purpose |
|------|---------|
| `services/groups.ts` | Group API client |
| `hooks/useGroups.ts` | React Query hooks |
| `components/groups/*` | GroupCard, AnnouncementCard, PollCard, EventCard |
| `components/chat/GroupChatHeader.tsx` | Group chat header |
| `app/(tabs)/groups.tsx` | Society groups list |
| `app/group/[id].tsx` | Group detail (tabs) |
| `app/group/join.tsx` | Join via invite code/link |

### Role Permissions

| Action | Member | Moderator | Admin |
|--------|--------|-----------|-------|
| View content | ✅ | ✅ | ✅ |
| Group chat | ✅ | ✅ | ✅ |
| Create announcement/poll/event | ❌ | ✅ | ✅ |
| Pin messages | ❌ | ✅ | ✅ |
| Remove members | ❌ | ✅ | ✅ |
| Update roles | ❌ | ❌ | ✅ |
| Share invite link | ❌ | ✅ | ✅ |

## Auto-Join Flow

When a user completes their profile with a society:
1. Default groups are created if missing
2. User is added to all society groups
3. User is added as chat participant for each group chat

## Next Phase

**Phase 5 — Marketplace**: Society-scoped listings, search, filters, bookmarks.
