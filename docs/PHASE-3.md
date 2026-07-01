# Phase 3 — Chat System

## What Was Built

Production-ready 1:1 private messaging with real-time delivery, read receipts, typing indicators, media sharing, and moderation tools.

### Backend

| File | Purpose |
|------|---------|
| `src/services/chat.service.ts` | Chat CRUD, messages, receipts, archive, search |
| `src/services/block.service.ts` | Block/unblock users, user search |
| `src/services/storage.service.ts` | Supabase signed upload URLs |
| `src/validators/chat.validator.ts` | Zod schemas for chat APIs |
| `src/controllers/chat.controller.ts` | Chat HTTP handlers |
| `src/controllers/user.controller.ts` | Block, report, search users |
| `src/routes/chat.routes.ts` | Chat API routes |
| `src/routes/user.routes.ts` | User moderation routes |
| `src/socket/handlers/chat.handlers.ts` | Real-time message handlers |
| `src/socket/presence.ts` | Online presence tracking |

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/chats` | List direct chats (search, archived filter) |
| POST | `/chats/direct` | Create or get direct chat |
| GET | `/chats/:chatId` | Get chat details |
| GET | `/chats/:chatId/messages` | Paginated messages (cursor) |
| POST | `/chats/:chatId/messages` | Send message (REST) |
| PATCH | `/chats/messages/:messageId` | Edit text message |
| DELETE | `/chats/messages/:messageId` | Delete message |
| POST | `/chats/messages/:messageId/forward` | Forward message |
| POST | `/chats/:chatId/read` | Mark chat as read |
| POST | `/chats/:chatId/archive` | Archive chat |
| DELETE | `/chats/:chatId/archive` | Unarchive chat |
| GET | `/chats/:chatId/search` | Search messages in chat |
| POST | `/chats/upload/sign` | Get signed media upload URL |
| GET | `/users/search` | Search users to start chat |
| POST | `/users/:userId/block` | Block user |
| DELETE | `/users/:userId/block` | Unblock user |
| POST | `/users/report` | Report user or message |

### Socket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `chat:join` / `chat:leave` | Client → Server | Join/leave chat room |
| `message:send` | Client → Server | Send message (real-time) |
| `message:new` | Server → Client | New message broadcast |
| `message:delivered` | Both | Delivery acknowledgment |
| `message:read` | Both | Read receipt |
| `message:edit` | Server → Client | Message edited |
| `message:delete` | Server → Client | Message deleted |
| `typing:start` / `typing:stop` | Client → Server | Typing state |
| `typing:indicator` | Server → Client | Typing broadcast |
| `user:status` | Server → Client | Online/offline presence |

### Mobile

| File | Purpose |
|------|---------|
| `services/chat.ts` | Chat API client |
| `services/upload.ts` | Media upload to Supabase |
| `hooks/useChats.ts` | Chat list with React Query |
| `hooks/useMessages.ts` | Messages + socket integration |
| `components/chat/ChatListItem.tsx` | Chat preview row |
| `components/chat/MessageBubble.tsx` | Message with actions (reply, edit, delete) |
| `components/chat/MessageInput.tsx` | Text input + image picker |
| `components/chat/TypingIndicator.tsx` | Typing animation label |
| `components/chat/ChatHeader.tsx` | Chat header with block/report |
| `app/(tabs)/chats.tsx` | Chat list screen |
| `app/chat/[id].tsx` | Conversation screen |
| `app/chat/new.tsx` | New chat / user search |

## Message Lifecycle

```
SENT → DELIVERED (recipient socket/ACK) → READ (recipient opens chat)
```

## E2E-Ready

Messages support optional `contentEncrypted` + `encryptionKeyId` fields. Client-side encryption can be added without schema changes.

## Next Phase

**Phase 4 — Society Groups**: Group chat, admins, announcements, polls, events, QR invites.
