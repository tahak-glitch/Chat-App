import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchGroups,
  fetchGroup,
  fetchAnnouncements,
  fetchPolls,
  fetchEvents,
  fetchGroupMembers,
  joinByInviteCode,
  muteGroup,
  unmuteGroup,
  votePoll,
  rsvpEvent,
  createAnnouncement,
  createPoll,
  createEvent,
} from '@/services/groups';

export function useGroups() {
  return useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
    staleTime: 60_000,
  });
}

export function useGroup(groupId: string) {
  return useQuery({
    queryKey: ['groups', groupId],
    queryFn: () => fetchGroup(groupId),
    enabled: !!groupId,
  });
}

export function useGroupAnnouncements(groupId: string) {
  return useQuery({
    queryKey: ['groups', groupId, 'announcements'],
    queryFn: () => fetchAnnouncements(groupId),
    enabled: !!groupId,
  });
}

export function useGroupPolls(groupId: string) {
  return useQuery({
    queryKey: ['groups', groupId, 'polls'],
    queryFn: () => fetchPolls(groupId),
    enabled: !!groupId,
  });
}

export function useGroupEvents(groupId: string) {
  return useQuery({
    queryKey: ['groups', groupId, 'events'],
    queryFn: () => fetchEvents(groupId),
    enabled: !!groupId,
  });
}

export function useGroupMembers(groupId: string) {
  return useQuery({
    queryKey: ['groups', groupId, 'members'],
    queryFn: () => fetchGroupMembers(groupId),
    enabled: !!groupId,
  });
}

export function useJoinByInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: joinByInviteCode,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['groups'] }),
  });
}

export function useMuteGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ groupId, hours }: { groupId: string; hours?: number }) =>
      muteGroup(groupId, hours),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['groups'] }),
  });
}

export function useUnmuteGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: unmuteGroup,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['groups'] }),
  });
}

export function useVotePoll(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ pollId, optionIds }: { pollId: string; optionIds: string[] }) =>
      votePoll(pollId, optionIds),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['groups', groupId, 'polls'] }),
  });
}

export function useRsvpEvent(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, status }: { eventId: string; status: 'GOING' | 'INTERESTED' | 'NOT_GOING' }) =>
      rsvpEvent(eventId, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['groups', groupId, 'events'] }),
  });
}

export function useCreateAnnouncement(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { title: string; content: string }) =>
      createAnnouncement(groupId, data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['groups', groupId, 'announcements'] }),
  });
}

export function useCreatePoll(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { question: string; options: string[] }) =>
      createPoll(groupId, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['groups', groupId, 'polls'] }),
  });
}

export function useCreateEvent(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { title: string; startDate: string; location?: string }) =>
      createEvent(groupId, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['groups', groupId, 'events'] }),
  });
}
