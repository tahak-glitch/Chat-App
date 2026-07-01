import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import {
  fetchAdminDashboard,
  fetchAdminReports,
  fetchAdminReport,
  reviewReport,
  fetchAdminUsers,
  updateAdminUser,
  fetchPendingMembers,
  approveMember,
  rejectMember,
  fetchAdminSocieties,
  fetchAuditLogs,
  removeListing,
  type ListReportsParams,
  type ListUsersParams,
} from '@/services/admin';

export function useAdminDashboard() {
  return useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: fetchAdminDashboard,
    staleTime: 30_000,
  });
}

export function useAdminReports(filters: ListReportsParams = {}) {
  return useInfiniteQuery({
    queryKey: ['admin', 'reports', filters],
    queryFn: ({ pageParam = 1 }) =>
      fetchAdminReports({ ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
  });
}

export function useAdminReport(id: string) {
  return useQuery({
    queryKey: ['admin', 'reports', id],
    queryFn: () => fetchAdminReport(id),
    enabled: !!id,
  });
}

export function useReviewReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...data
    }: {
      id: string;
      status: 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
      resolution?: string;
      removeListing?: boolean;
    }) => reviewReport(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useAdminUsers(filters: ListUsersParams = {}) {
  return useInfiniteQuery({
    queryKey: ['admin', 'users', filters],
    queryFn: ({ pageParam = 1 }) =>
      fetchAdminUsers({ ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
  });
}

export function useUpdateAdminUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      ...data
    }: {
      userId: string;
      role?: 'USER' | 'MODERATOR' | 'ADMIN';
      suspend?: boolean;
    }) => updateAdminUser(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function usePendingMembers() {
  return useQuery({
    queryKey: ['admin', 'members', 'pending'],
    queryFn: fetchPendingMembers,
  });
}

export function useApproveMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: approveMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useRejectMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rejectMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useAdminSocieties() {
  return useQuery({
    queryKey: ['admin', 'societies'],
    queryFn: fetchAdminSocieties,
  });
}

export function useAuditLogs() {
  return useInfiniteQuery({
    queryKey: ['admin', 'audit-logs'],
    queryFn: ({ pageParam = 1 }) => fetchAuditLogs(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
  });
}

export function useRemoveListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeListing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}
