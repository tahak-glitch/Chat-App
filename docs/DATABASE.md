# Communex — Database Design

## Entity Relationship Overview

```
User ──────┬──── Society
           │
           ├──── GroupMember ──── Group ──── Society
           │
           ├──── ChatParticipant ──── Chat ──── Message
           │
           ├──── Listing ──── Category
           │         ├──── ListingImage
           │         ├──── Bookmark
           │         └──── ListingLike
           │
           ├──── Notification
           ├──── Report
           ├──── BlockedUser
           └──── ArchivedChat

Group ─────┬──── Announcement
           ├──── Poll ──── PollOption ──── PollVote
           ├──── Event ──── EventAttendee
           └──── PinnedMessage
```

## Table Summary

| Table | Purpose |
|-------|---------|
| `users` | User profiles linked to Supabase Auth |
| `societies` | Residential communities |
| `groups` | Society sub-communities (Residents, Committee, etc.) |
| `group_members` | Group membership with roles |
| `chats` | Direct and group conversation containers |
| `chat_participants` | Users in a chat with read tracking |
| `messages` | All chat messages with media support |
| `message_receipts` | Per-user delivery/read status |
| `typing_indicators` | Ephemeral typing state |
| `categories` | Marketplace listing categories |
| `listings` | Buy/sell marketplace items |
| `listing_images` | Listing photo gallery |
| `bookmarks` | Saved listings |
| `listing_likes` | Listing favorites |
| `events` | Society/group events |
| `event_attendees` | RSVP tracking |
| `polls` | Group polls |
| `poll_options` | Poll choices |
| `poll_votes` | User votes |
| `announcements` | Group announcements |
| `pinned_messages` | Pinned chat messages |
| `notifications` | Push/in-app notifications |
| `reports` | User/listing/message reports |
| `blocked_users` | User blocking |
| `archived_chats` | Archived conversations |
| `message_mentions` | @mentions in group messages |
| `society_members` | Society membership with approval |
| `refresh_tokens` | Server-side token tracking |
| `audit_logs` | Admin action audit trail |

## Indexing Strategy

- `users.supabase_user_id` — UNIQUE, auth lookup
- `users.society_id` — society member queries
- `messages.chat_id, created_at` — chat history pagination
- `messages.sender_id` — user message search
- `listings.society_id, status, created_at` — marketplace browse
- `listings.category_id` — category filter
- `listings.price` — price sort
- `listings(latitude, longitude)` — nearby search (PostGIS optional)
- `notifications.user_id, is_read, created_at` — notification feed
- `group_members.group_id, user_id` — UNIQUE membership

## Enums

See `backend/prisma/schema.prisma` for the canonical enum definitions.
