import { apiClient } from './api';
import type { Group } from '@/types';

export async function fetchGroups(): Promise<Group[]> {
  const response = await apiClient.get<Group[]>('/groups');
  return response.data ?? [];
}

export async function fetchGroup(groupId: string): Promise<Group> {
  const response = await apiClient.get<Group>(`/groups/${groupId}`);
  if (!response.data) throw new Error('Group not found');
  return response.data;
}
