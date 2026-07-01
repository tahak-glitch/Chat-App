import { Link } from 'react-router-dom';
import { Avatar, Button, Card } from '@/components/ui';
import { useAuth } from '@/providers/AuthProvider';

function isAdminRole(role?: string) {
  return role === 'ADMIN' || role === 'SUPER_ADMIN';
}

export function ProfilePage() {
  const { user, profile, signOut } = useAuth();

  if (!user) return null;

  const handleLogout = async () => {
    if (window.confirm('Sign out?')) {
      await signOut();
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border-light px-4 py-4 dark:border-border-dark">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile</h1>
      </header>

      <div className="flex flex-col items-center px-4 py-8">
        <Avatar name={user.name} imageUrl={user.avatarUrl} size="xl" />
        <h2 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">{user.name}</h2>
        {user.bio && <p className="mt-1 text-center text-slate-500">{user.bio}</p>}
      </div>

      <div className="px-4">
        <Card className="space-y-3">
          <Row label="Email" value={user.email} />
          <Row label="Apartment" value={user.apartmentNumber} />
          <Row label="Society" value={user.society?.name} />
          <Row label="Role" value={user.role} />
          <Row label="Groups joined" value={String(profile?.groupsJoined ?? 0)} />
          <Row label="Listings" value={String(profile?.listingsCount ?? 0)} />
        </Card>

        {isAdminRole(user.role) && (
          <div className="mt-4">
            <Link to="/admin">
              <Button variant="secondary" fullWidth>
                Open Admin Panel
              </Button>
            </Link>
          </div>
        )}

        <div className="mt-6">
          <Button variant="danger" fullWidth onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border-light py-2 last:border-0 dark:border-border-dark">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-medium text-slate-900 dark:text-white">
        {value || 'Not set'}
      </span>
    </div>
  );
}
