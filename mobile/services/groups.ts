import { apiClient } from './api';
import type { Group, GroupMember, Announcement, Poll, Event, GroupMemberRole } from '@/types';

export async function fetchGroups(): Promise<Group[]> {
  const response = await apiClient.get<Group[]>('/groups');
  return response.data ?? [];
}

export async function fetchGroup(groupId: string): Promise<Group> {
  const response = await apiClient.get<Group>(`/groups/${groupId}`);
  if (!response.data) throw new Error('Group not found');
  return response.data;
}

export async function joinByInviteCode(inviteCode: string): Promise<Group> {
  const response = await apiClient.post<Group>('/groups/join', { inviteCode });
  if (!response.data) throw new Error('Failed to join group');
  return response.data;
}

export async function joinGroup(groupId: string): Promise<Group> {
  const response = await apiClient.post<Group>(`/groups/${groupId}/join`);
  if (!response.data) throw new Error('Failed to join group');
  return response.data;
}

export async function leaveGroup(groupId: string): Promise<void> {
  await apiClient.post(`/groups/${groupId}/leave`);
}

export async function muteGroup(groupId: string, hours?: number): Promise<void> {
  await apiClient.post(`/groups/${groupId}/mute`, { hours });
}

export async function unmuteGroup(groupId: string): Promise<void> {
  await apiClient.delete(`/groups/${groupId}/mute`);
}

export async function fetchGroupMembers(groupId: string): Promise<GroupMember[]> {
  const response = await apiClient.get<GroupMember[]>(`/groups/${groupId}/members`);
  return response.data ?? [];
}

export async function fetchInviteInfo(groupId: string) {
  const response = await apiClient.get<{
    inviteCode: string;
    inviteLink: string;
    qrData: string;
  }>(`/groups/${groupId}/invite`);
  return response.data!;
}

export async function removeMember(groupId: string, userId: string): Promise<void> {
  await apiClient.delete(`/groups/${groupId}/members/${userId}`);
}

export async function updateMemberRole(
  groupId: string,
  userId: string,
  role: GroupMemberRole,
): Promise<void> {
  await apiClient.patch(`/groups/${groupId}/members/${userId}/role`, { role });
}

export async function fetchAnnouncements(groupId: string): Promise<Announcement[]> {
  const response = await apiClient.get<Announcement[]>(`/groups/${groupId}/announcements`);
  return response.data ?? [];
}

export async function createAnnouncement(
  groupId: string,
  data: { title: string; content: string; isPinned?: boolean },
): Promise<Announcement> {
  const response = await apiClient.post<Announcement>(`/groups/${groupId}/announcements`, data);
  if (!response.data) throw new Error('Failed to create announcement');
  return response.data;
}

export async function fetchPolls(groupId: string): Promise<Poll[]> {
  const response = await apiClient.get<Poll[]>(`/groups/${groupId}/polls`);
  return response.data ?? [];
}

export async function createPoll(
  groupId: string,
  data: { question: string; options: string[]; isMultipleChoice?: boolean },
): Promise<Poll> {
  const response = await apiClient.post<Poll>(`/groups/${groupId}/polls`, data);
  if (!response.data) throw new Error('Failed to create poll');
  return response.data;
}

export async function votePoll(pollId: string, optionIds: string[]): Promise<Poll[]> {
  const response = await apiClient.post<Poll[]>(`/groups/polls/${pollId}/vote`, { optionIds });
  return response.data ?? [];
}

export async function fetchEvents(groupId: string): Promise<Event[]> {
  const response = await apiClient.get<Event[]>(`/groups/${groupId}/events`);
  return response.data ?? [];
}

export async function createEvent(
  groupId: string,
  data: {
    title: string;
    description?: string;
    startDate: string;
    endDate?: string;
    location?: string;
  },
): Promise<Event> {
  const response = await apiClient.post<Event>(`/groups/${groupId}/events`, data);
  if (!response.data) throw new Error('Failed to create event');
  return response.data;
}

export async function rsvpEvent(
  eventId: string,
  status: 'GOING' | 'INTERESTED' | 'NOT_GOING',
): Promise<void> {
  await apiClient.post(`/groups/events/${eventId}/rsvp`, { status });
}

export async function createGroup(data: {
  name: string;
  description?: string;
}): Promise<Group> {
  const response = await apiClient.post<Group>('/groups', data);
  if (!response.data) throw new Error('Failed to create group');
  return response.data;
}

const GROUP_TYPE_ICONS: Record<string, string> = {
  RESIDENTS: 'people',
  COMMITTEE: 'shield',
  SECURITY: 'lock-closed',
  MAINTENANCE: 'construct',
  EVENTS: 'calendar',
  BUY_SELL: 'storefront',
  ANNOUNCEMENTS: 'megaphone',
  CUSTOM: 'grid',
};

export function getGroupIcon(type: string): string {
  return GROUP_TYPE_ICONS[type] ?? 'people';
}
