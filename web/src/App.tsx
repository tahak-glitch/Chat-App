import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { AppLayout } from '@/layouts/AppLayout';
import { AdminGuard, AdminLayout } from '@/layouts/AdminLayout';
import { LoginPage } from '@/pages/auth/LoginPage';
import { SignupPage } from '@/pages/auth/SignupPage';
import { AuthCallbackPage } from '@/pages/auth/AuthCallbackPage';
import { CompleteProfilePage } from '@/pages/auth/CompleteProfilePage';
import { ChatsPage } from '@/pages/ChatsPage';
import { ChatDetailPage } from '@/pages/ChatDetailPage';
import { NewChatPage } from '@/pages/NewChatPage';
import { GroupsPage } from '@/pages/GroupsPage';
import { MarketplacePage } from '@/pages/MarketplacePage';
import { ListingDetailPage } from '@/pages/ListingDetailPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminReportsPage } from '@/pages/admin/AdminReportsPage';
import { AdminMembersPage } from '@/pages/admin/AdminMembersPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminAuditPage } from '@/pages/admin/AdminAuditPage';
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { Spinner } from '@/components/ui/Spinner';

export function App() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route path="/complete-profile" element={<CompleteProfilePage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />

      <Route path="/" element={<Navigate to="/chats" replace />} />

      <Route element={<AppLayout />}>
        <Route path="/chats" element={<ChatsPage />} />
        <Route path="/chats/new" element={<NewChatPage />} />
        <Route path="/groups" element={<GroupsPage />} />
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="/chats/:id" element={<ChatDetailPage />} />
      <Route path="/marketplace/:id" element={<ListingDetailPage />} />

      <Route element={<AdminGuard />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
          <Route path="/admin/members" element={<AdminMembersPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/audit" element={<AdminAuditPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/chats" replace />} />
    </Routes>
  );
}
