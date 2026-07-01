import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchPendingMembers,
  approveMember,
  rejectMember,
} from '@/lib/admin';
import { Avatar, EmptyState, Spinner } from '@/components/ui';

export function AdminMembersPage() {
  const queryClient = useQueryClient();
  const { data: members, isLoading } = useQuery({
    queryKey: ['admin', 'members', 'pending'],
    queryFn: fetchPendingMembers,
  });

  const approve = useMutation({
    mutationFn: approveMember,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  });

  const reject = useMutation({
    mutationFn: rejectMember,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  });

  if (isLoading) return <Spinner />;

  if (!members?.length) {
    return <EmptyState title="No pending approvals" description="All membership requests are handled." />;
  }

  return (
    <ul className="divide-y divide-border-light rounded-card border border-border-light bg-white dark:divide-border-dark dark:border-border-dark dark:bg-surface-dark">
      {members.map((item) => (
        <li key={item.id} className="flex items-center gap-3 px-4 py-3">
          <Avatar name={item.user.name} imageUrl={item.user.avatarUrl} />
          <div className="min-w-0 flex-1">
            <p className="font-medium text-slate-900 dark:text-white">{item.user.name}</p>
            <p className="text-sm text-slate-500">
              {item.user.email ?? item.society.name}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Reject ${item.user.name}?`)) reject.mutate(item.id);
            }}
            className="rounded-button px-3 py-1.5 text-sm text-error hover:bg-red-50"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={() => approve.mutate(item.id)}
            className="rounded-button bg-success px-3 py-1.5 text-sm font-medium text-white"
          >
            Approve
          </button>
        </li>
      ))}
    </ul>
  );
}
