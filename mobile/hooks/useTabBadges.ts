import { useQuery } from '@tanstack/react-query';
import { fetchChats } from '@/services/chat';
import { useUnreadCount } from './useNotifications';
import { useAuth } from '@/providers/AuthProvider';

function formatBadge(count: number): number | undefined {
  if (count <= 0) return undefined;
  return count > 99 ? 99 : count;
}

export function useTabBadges() {
  const { isAuthenticated } = useAuth();
  const { data: notificationCount = 0 } = useUnreadCount(isAuthenticated);

  const { data: chats } = useQuery({
    queryKey: ['chats', '', false],
    queryFn: () => fetchChats({ archived: false }),
    enabled: isAuthenticated,
    refetchInterval: 30_000,
    staleTime: 15_000,
  });

  let chatsUnread = 0;
  let groupsUnread = 0;

  for (const chat of chats ?? []) {
    const count = chat.unreadCount ?? 0;
    if (count <= 0) continue;
    if (chat.type === 'GROUP') {
      groupsUnread += count;
    } else {
      chatsUnread += count;
    }
  }

  return {
    chats: formatBadge(chatsUnread),
    groups: formatBadge(groupsUnread),
    profile: formatBadge(notificationCount),
  };
}
