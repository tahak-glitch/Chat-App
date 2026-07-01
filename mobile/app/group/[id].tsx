import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  Share,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  useGroup,
  useGroupAnnouncements,
  useGroupPolls,
  useGroupEvents,
  useGroupMembers,
  useVotePoll,
  useRsvpEvent,
  useMuteGroup,
  useUnmuteGroup,
} from '@/hooks/useGroups';
import { AnnouncementCard } from '@/components/groups/AnnouncementCard';
import { PollCard } from '@/components/groups/PollCard';
import { EventCard } from '@/components/groups/EventCard';
import { Avatar, Button, ErrorState } from '@/components/ui';
import { fetchInviteInfo, getGroupIcon, leaveGroup } from '@/services/groups';
import { useAuth } from '@/providers/AuthProvider';

type Tab = 'announcements' | 'polls' | 'events' | 'members';

const TABS: { key: Tab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'announcements', label: 'News', icon: 'megaphone-outline' },
  { key: 'polls', label: 'Polls', icon: 'bar-chart-outline' },
  { key: 'events', label: 'Events', icon: 'calendar-outline' },
  { key: 'members', label: 'Members', icon: 'people-outline' },
];

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('announcements');

  const { data: group, isLoading, error } = useGroup(id!);
  const { data: announcements } = useGroupAnnouncements(id!);
  const { data: polls } = useGroupPolls(id!);
  const { data: events } = useGroupEvents(id!);
  const { data: members } = useGroupMembers(id!);
  const votePoll = useVotePoll(id!);
  const rsvpEvent = useRsvpEvent(id!);
  const muteGroup = useMuteGroup();
  const unmuteGroup = useUnmuteGroup();

  const isModerator = group?.myRole === 'ADMIN' || group?.myRole === 'MODERATOR';

  const handleMenu = () => {
    if (!group) return;

    const options = [
      group.chatId
        ? { text: 'Open group chat', onPress: () => router.push(`/chat/${group.chatId}`) }
        : null,
      {
        text: group.isMuted ? 'Unmute notifications' : 'Mute notifications',
        onPress: () =>
          group.isMuted
            ? unmuteGroup.mutate(group.id)
            : muteGroup.mutate({ groupId: group.id, hours: 24 }),
      },
      isModerator
        ? {
            text: 'Share invite link',
            onPress: async () => {
              const info = await fetchInviteInfo(group.id);
              await Share.share({
                message: `Join ${group.name} on Communex: ${info.inviteLink}`,
              });
            },
          }
        : null,
      {
        text: 'Leave group',
        style: 'destructive' as const,
        onPress: () =>
          Alert.alert('Leave group', `Leave ${group.name}?`, [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Leave',
              style: 'destructive',
              onPress: async () => {
                await leaveGroup(group.id);
                router.back();
              },
            },
          ]),
      },
      { text: 'Cancel', style: 'cancel' as const },
    ].filter(Boolean);

    Alert.alert(group.name, undefined, options as never);
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background-light dark:bg-background-dark">
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  if (error || !group) {
    return <ErrorState title="Group not found" />;
  }

  const iconName = getGroupIcon(group.type) as keyof typeof Ionicons.glyphMap;

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="px-4 py-3 border-b border-border-light dark:border-border-dark">
        <View className="flex-row items-center">
          <Pressable onPress={() => router.back()} className="p-1 mr-2">
            <Ionicons name="arrow-back" size={24} color="#4F46E5" />
          </Pressable>
          <View className="w-10 h-10 rounded-full bg-primary-50 items-center justify-center">
            <Ionicons name={iconName} size={20} color="#4F46E5" />
          </View>
          <View className="flex-1 ml-3">
            <Text className="font-bold text-lg text-text-primary-light dark:text-text-primary-dark">
              {group.name}
            </Text>
            <Text className="text-xs text-text-secondary-light">
              {group.memberCount} members
            </Text>
          </View>
          <Pressable onPress={handleMenu} className="p-2">
            <Ionicons name="ellipsis-vertical" size={22} color="#64748B" />
          </Pressable>
        </View>

        {group.chatId && (
          <Button
            title="Open group chat"
            variant="outline"
            onPress={() => router.push(`/chat/${group.chatId}`)}
            fullWidth
            className="mt-3"
          />
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="border-b border-border-light dark:border-border-dark">
        {TABS.map((tab) => (
          <Pressable
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            className={`flex-row items-center px-4 py-3 border-b-2 ${
              activeTab === tab.key ? 'border-primary-600' : 'border-transparent'
            }`}
          >
            <Ionicons
              name={tab.icon}
              size={16}
              color={activeTab === tab.key ? '#4F46E5' : '#94A3B8'}
            />
            <Text
              className={`ml-1.5 text-sm font-medium ${
                activeTab === tab.key ? 'text-primary-600' : 'text-text-secondary-light'
              }`}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView className="flex-1 px-4 py-4">
        {activeTab === 'announcements' && (
          <>
            {!announcements?.length ? (
              <Text className="text-center text-text-secondary-light py-8">No announcements yet</Text>
            ) : (
              announcements.map((a) => <AnnouncementCard key={a.id} announcement={a} />)
            )}
          </>
        )}

        {activeTab === 'polls' && (
          <>
            {!polls?.length ? (
              <Text className="text-center text-text-secondary-light py-8">No polls yet</Text>
            ) : (
              polls.map((p) => (
                <PollCard
                  key={p.id}
                  poll={p}
                  onVote={(pollId, optionIds) =>
                    votePoll.mutate({ pollId, optionIds })
                  }
                />
              ))
            )}
          </>
        )}

        {activeTab === 'events' && (
          <>
            {!events?.length ? (
              <Text className="text-center text-text-secondary-light py-8">No events yet</Text>
            ) : (
              events.map((e) => (
                <EventCard
                  key={e.id}
                  event={e}
                  onRsvp={(eventId, status) => rsvpEvent.mutate({ eventId, status })}
                />
              ))
            )}
          </>
        )}

        {activeTab === 'members' && (
          <>
            {members?.map((m) => (
              <View
                key={m.id}
                className="flex-row items-center py-3 border-b border-border-light dark:border-border-dark"
              >
                <Avatar name={m.user?.name ?? 'User'} imageUrl={m.user?.avatarUrl} size="md" />
                <View className="flex-1 ml-3">
                  <Text className="font-medium text-text-primary-light dark:text-text-primary-dark">
                    {m.user?.name}
                    {m.userId === user?.id ? ' (you)' : ''}
                  </Text>
                  <Text className="text-xs text-text-secondary-light">
                    {[m.user?.apartmentNumber, m.role.toLowerCase()].filter(Boolean).join(' · ')}
                  </Text>
                </View>
                {(m.role === 'ADMIN' || m.role === 'MODERATOR') && (
                  <View className="px-2 py-0.5 rounded-full bg-primary-50">
                    <Text className="text-xs text-primary-600 font-medium">{m.role}</Text>
                  </View>
                )}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
