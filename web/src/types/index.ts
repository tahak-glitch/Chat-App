// ─────────────────────────────────────────────
// ENUMS (mirror Prisma schema)
// ─────────────────────────────────────────────

export type UserRole = 'USER' | 'MODERATOR' | 'ADMIN' | 'SUPER_ADMIN';
export type UserStatus = 'ONLINE' | 'OFFLINE' | 'AWAY';
export type GroupType =
  | 'RESIDENTS'
  | 'COMMITTEE'
  | 'SECURITY'
  | 'MAINTENANCE'
  | 'EVENTS'
  | 'BUY_SELL'
  | 'ANNOUNCEMENTS'
  | 'CUSTOM';
export type GroupMemberRole = 'MEMBER' | 'MODERATOR' | 'ADMIN';
export type ChatType = 'DIRECT' | 'GROUP';
export type MessageType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'DOCUMENT' | 'VOICE' | 'SYSTEM';
export type MessageStatus = 'SENT' | 'DELIVERED' | 'READ';
export type ListingCondition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'POOR';
export type ListingStatus = 'ACTIVE' | 'SOLD' | 'RESERVED' | 'REMOVED' | 'REPORTED';
export type NotificationType =
  | 'MESSAGE'
  | 'GROUP_INVITE'
  | 'GROUP_MENTION'
  | 'ANNOUNCEMENT'
  | 'EVENT'
  | 'POLL'
  | 'LISTING_INQUIRY'
  | 'LISTING_LIKE'
  | 'SYSTEM';
export type ReportType = 'USER' | 'LISTING' | 'MESSAGE' | 'GROUP';
export type ReportStatus = 'PENDING' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
export type SocietyMemberStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type EventAttendeeStatus = 'GOING' | 'INTERESTED' | 'NOT_GOING';

// ─────────────────────────────────────────────
// API RESPONSE
// ─────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page?: number;
  limit?: number;
  total?: number;
  hasMore?: boolean;
  cursor?: string;
}

// ─────────────────────────────────────────────
// USER
// ─────────────────────────────────────────────

export interface User {
  id: string;
  supabaseUserId: string;
  email?: string | null;
  phone?: string | null;
  name: string;
  bio?: string | null;
  avatarUrl?: string | null;
  apartmentNumber?: string | null;
  role: UserRole;
  status: UserStatus;
  lastSeenAt?: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  societyId?: string | null;
  society?: Society | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile extends User {
  groupsJoined: number;
  listingsCount: number;
  friendsCount?: number;
  isProfileComplete?: boolean;
}

// ─────────────────────────────────────────────
// SOCIETY & GROUPS
// ─────────────────────────────────────────────

export interface Society {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country: string;
  zipCode?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Group {
  id: string;
  societyId: string;
  name: string;
  slug: string;
  description?: string | null;
  type: GroupType;
  avatarUrl?: string | null;
  isPrivate: boolean;
  inviteCode?: string;
  qrCodeUrl?: string | null;
  createdById: string;
  memberCount?: number;
  chatId?: string | null;
  unreadCount?: number;
  isMuted?: boolean;
  mutedUntil?: string | null;
  myRole?: GroupMemberRole | null;
  isMember?: boolean;
  society?: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  role: GroupMemberRole;
  joinedAt: string;
  mutedUntil?: string | null;
  isActive: boolean;
  user?: User;
}

// ─────────────────────────────────────────────
// CHAT & MESSAGING
// ─────────────────────────────────────────────

export interface Chat {
  id: string;
  type: ChatType;
  societyId?: string | null;
  groupId?: string | null;
  participants: ChatParticipant[];
  lastMessage?: Message | null;
  unreadCount?: number;
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatParticipant {
  id: string;
  chatId: string;
  userId: string;
  joinedAt: string;
  isMuted: boolean;
  lastReadAt?: string | null;
  user?: User;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  type: MessageType;
  content?: string | null;
  mediaUrl?: string | null;
  mediaType?: string | null;
  mediaSize?: number | null;
  mediaDuration?: number | null;
  thumbnailUrl?: string | null;
  replyToId?: string | null;
  replyTo?: Message | null;
  forwardedFromId?: string | null;
  status: MessageStatus;
  isEdited: boolean;
  editedAt?: string | null;
  isDeleted: boolean;
  deletedForEveryone: boolean;
  sender?: User;
  receipts?: MessageReceipt[];
  mentions?: MessageMention[];
  createdAt: string;
  updatedAt: string;
}

export interface MessageReceipt {
  id: string;
  messageId: string;
  userId: string;
  status: MessageStatus;
  readAt?: string | null;
}

export interface MessageMention {
  id: string;
  messageId: string;
  userId: string;
  user?: User;
}

export interface TypingIndicator {
  chatId: string;
  userId: string;
  isTyping: boolean;
  user?: User;
}

// ─────────────────────────────────────────────
// MARKETPLACE
// ─────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
  sortOrder: number;
}

export interface Listing {
  id: string;
  societyId: string;
  sellerId: string;
  categoryId: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  condition: ListingCondition;
  location?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status: ListingStatus;
  views: number;
  images: ListingImage[];
  category?: Category;
  seller?: User;
  isBookmarked?: boolean;
  isLiked?: boolean;
  likesCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ListingImage {
  id: string;
  listingId: string;
  url: string;
  sortOrder: number;
}

export interface ListingFilters {
  categoryId?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: ListingCondition;
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'nearest';
  latitude?: number;
  longitude?: number;
}

// ─────────────────────────────────────────────
// GROUP FEATURES
// ─────────────────────────────────────────────

export interface Announcement {
  id: string;
  groupId: string;
  createdById: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdBy?: User;
  createdAt: string;
  updatedAt: string;
}

export interface Poll {
  id: string;
  groupId: string;
  createdById: string;
  question: string;
  isMultipleChoice: boolean;
  expiresAt?: string | null;
  options: PollOption[];
  totalVotes?: number;
  hasVoted?: boolean;
  createdAt: string;
}

export interface PollOption {
  id: string;
  pollId: string;
  text: string;
  sortOrder: number;
  voteCount?: number;
  percentage?: number;
}

export interface Event {
  id: string;
  groupId: string;
  createdById: string;
  title: string;
  description?: string | null;
  startDate: string;
  endDate?: string | null;
  location?: string | null;
  coverImageUrl?: string | null;
  maxAttendees?: number | null;
  attendeeCount?: number;
  userStatus?: EventAttendeeStatus;
  createdAt: string;
  updatedAt: string;
}

// ─────────────────────────────────────────────
// NOTIFICATIONS & MODERATION
// ─────────────────────────────────────────────

export interface NotificationData {
  chatId?: string;
  messageId?: string;
  groupId?: string;
  listingId?: string;
  announcementId?: string;
  pollId?: string;
  eventId?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data: NotificationData | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationSettings {
  pushEnabled: boolean;
  messagesEnabled: boolean;
  groupsEnabled: boolean;
  marketplaceEnabled: boolean;
  announcementsEnabled: boolean;
}

export interface Report {
  id: string;
  reporterId: string;
  type: ReportType;
  reason: string;
  description?: string | null;
  status: ReportStatus;
  createdAt: string;
}

// ─────────────────────────────────────────────
// ADMIN
// ─────────────────────────────────────────────

export interface AdminDashboard {
  totalUsers: number;
  activeListings: number;
  pendingReports: number;
  pendingMembers: number;
  totalGroups: number;
  reportsThisWeek: number;
  scope: 'society' | 'platform';
}

export interface AdminReport {
  id: string;
  type: ReportType;
  reason: string;
  description?: string | null;
  status: ReportStatus;
  resolution?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
  reporter: { id: string; name: string; avatarUrl?: string | null; email?: string | null };
  reviewedBy?: { id: string; name: string } | null;
  reportedListing?: {
    id: string;
    title: string;
    status: string;
    seller: { id: string; name: string };
  } | null;
  reportedUserId?: string | null;
  reportedMessageId?: string | null;
}

export interface AdminUser {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  apartmentNumber?: string | null;
  role: UserRole;
  status: UserStatus;
  societyId?: string | null;
  society?: { id: string; name: string } | null;
  isSuspended: boolean;
  createdAt: string;
}

export interface PendingMember {
  id: string;
  societyId: string;
  userId: string;
  status: SocietyMemberStatus;
  createdAt: string;
  user: { id: string; name: string; email?: string | null; avatarUrl?: string | null };
  society: { id: string; name: string };
}

export interface AdminSociety {
  id: string;
  name: string;
  slug: string;
  city?: string | null;
  isActive: boolean;
  userCount: number;
  groupCount: number;
  listingCount: number;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: unknown;
  createdAt: string;
  user: { id: string; name: string };
}

// ─────────────────────────────────────────────
// SOCKET EVENTS
// ─────────────────────────────────────────────

/** Events the client emits to the server */
export interface ClientToServerEvents {
  'user:online': { userId: string };
  'chat:join': { chatId: string };
  'chat:leave': { chatId: string };
  'message:send': {
    chatId: string;
    type: MessageType;
    content?: string;
    mediaUrl?: string;
    replyToId?: string;
  };
  'message:delivered': { messageId: string };
  'message:read': { messageId?: string; chatId?: string };
  'typing:start': { chatId: string };
  'typing:stop': { chatId: string };
}

/** Events the client receives from the server */
export interface ServerToClientEvents {
  'user:status': { userId: string; status: UserStatus };
  'message:new': Message;
  'message:delivered': { messageId: string; userId: string; status?: MessageStatus };
  'message:read': { messageId?: string; userId: string; chatId?: string; readAt?: string };
  'message:edit': { messageId: string; content: string; isEdited?: boolean; editedAt?: string | null };
  'message:delete': { messageId: string; forEveryone: boolean };
  'typing:indicator': TypingIndicator;
}

// ─────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  password: string;
  name: string;
  phone?: string;
}

export interface PhoneOtpRequest {
  phone: string;
}

export interface PhoneOtpVerify {
  phone: string;
  otp: string;
}
