import { apiClient } from './api';
import type {
  AdminDashboard,
  AdminReport,
  AdminUser,
  PendingMember,
  AdminSociety,
  AuditLog,
  ReportStatus,
  ReportType,
  UserRole,
} from '@/types';

export async function fetchAdminDashboard(): Promise<AdminDashboard> {
  const res = await apiClient.get<AdminDashboard>('/admin/dashboard');
  return res.data!;
}

export interface ListReportsParams {
  page?: number;
  limit?: number;
  status?: ReportStatus;
  type?: ReportType;
}

export async function fetchAdminReports(params: ListReportsParams = {}) {
  const search = new URLSearchParams();
  if (params.page) search.set('page', String(params.page));
  if (params.limit) search.set('limit', String(params.limit));
  if (params.status) search.set('status', params.status);
  if (params.type) search.set('type', params.type);

  const qs = search.toString();
  const res = await apiClient.get<AdminReport[]>(
    `/admin/reports${qs ? `?${qs}` : ''}`,
  );
  return {
    reports: res.data ?? [],
    page: res.meta?.page ?? 1,
    limit: res.meta?.limit ?? 20,
    total: res.meta?.total ?? 0,
    hasMore: res.meta?.hasMore ?? false,
  };
}

export async function fetchAdminReport(id: string): Promise<AdminReport> {
  const res = await apiClient.get<AdminReport>(`/admin/reports/${id}`);
  return res.data!;
}

export async function reviewReport(
  id: string,
  data: {
    status: ReportStatus;
    resolution?: string;
    removeListing?: boolean;
  },
): Promise<AdminReport> {
  const res = await apiClient.patch<AdminReport>(`/admin/reports/${id}/review`, data);
  return res.data!;
}

export interface ListUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
}

export async function fetchAdminUsers(params: ListUsersParams = {}) {
  const search = new URLSearchParams();
  if (params.page) search.set('page', String(params.page));
  if (params.limit) search.set('limit', String(params.limit));
  if (params.search) search.set('search', params.search);
  if (params.role) search.set('role', params.role);

  const qs = search.toString();
  const res = await apiClient.get<AdminUser[]>(
    `/admin/users${qs ? `?${qs}` : ''}`,
  );
  return {
    users: res.data ?? [],
    page: res.meta?.page ?? 1,
    limit: res.meta?.limit ?? 20,
    total: res.meta?.total ?? 0,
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

export async function fetchAdminSocieties(): Promise<AdminSociety[]> {
  const res = await apiClient.get<AdminSociety[]>('/admin/societies');
  return res.data ?? [];
}

export async function fetchAuditLogs(page = 1) {
  const res = await apiClient.get<AuditLog[]>(`/admin/audit-logs?page=${page}`);
  return {
    logs: res.data ?? [],
    page: res.meta?.page ?? 1,
    hasMore: res.meta?.hasMore ?? false,
  };
}

export async function removeListing(listingId: string): Promise<void> {
  await apiClient.post(`/admin/listings/${listingId}/remove`);
}
