import { apiClient } from './api';
import type {
  AdminDashboard,
  AdminReport,
  AdminUser,
  PendingMember,
  AuditLog,
  ReportStatus,
  ReportType,
  UserRole,
} from '@/types';

export async function fetchAdminDashboard(): Promise<AdminDashboard> {
  const res = await apiClient.get<AdminDashboard>('/admin/dashboard');
  return res.data!;
}

export async function fetchAdminReports(params: {
  page?: number;
  status?: ReportStatus;
  type?: ReportType;
} = {}) {
  const search = new URLSearchParams();
  if (params.page) search.set('page', String(params.page));
  if (params.status) search.set('status', params.status);
  if (params.type) search.set('type', params.type);
  const qs = search.toString();
  const res = await apiClient.get<AdminReport[]>(`/admin/reports${qs ? `?${qs}` : ''}`);
  return {
    reports: res.data ?? [],
    hasMore: res.meta?.hasMore ?? false,
  };
}

export async function fetchAdminUsers(params: { page?: number; search?: string } = {}) {
  const search = new URLSearchParams();
  if (params.page) search.set('page', String(params.page));
  if (params.search) search.set('search', params.search);
  const qs = search.toString();
  const res = await apiClient.get<AdminUser[]>(`/admin/users${qs ? `?${qs}` : ''}`);
  return {
    users: res.data ?? [],
    hasMore: res.meta?.hasMore ?? false,
  };
}

export async function fetchPendingMembers(): Promise<PendingMember[]> {
  const res = await apiClient.get<PendingMember[]>('/admin/members/pending');
  return res.data ?? [];
}

export async function approveMember(memberId: string): Promise<void> {
  await apiClient.post(`/admin/members/${memberId}/approve`);
}

export async function rejectMember(memberId: string): Promise<void> {
  await apiClient.post(`/admin/members/${memberId}/reject`);
}

export async function fetchAuditLogs(page = 1) {
  const res = await apiClient.get<AuditLog[]>(`/admin/audit-logs?page=${page}`);
  return {
    logs: res.data ?? [],
    hasMore: res.meta?.hasMore ?? false,
  };
}

export async function updateAdminUser(
  userId: string,
  data: { role?: UserRole; suspend?: boolean },
): Promise<AdminUser> {
  const res = await apiClient.patch<AdminUser>(`/admin/users/${userId}`, data);
  return res.data!;
}
