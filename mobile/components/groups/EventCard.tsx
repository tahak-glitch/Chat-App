import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/ui/Card';
import type { Event, EventAttendeeStatus } from '@/types';

interface EventCardProps {
  event: Event;
  onRsvp: (eventId: string, status: EventAttendeeStatus) => void;
}

function formatEventDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function EventCard({ event, onRsvp }: EventCardProps) {
  const statuses: { label: string; value: EventAttendeeStatus; icon: keyof typeof Ionicons.glyphMap }[] = [
    { label: 'Going', value: 'GOING', icon: 'checkmark-circle' },
    { label: 'Interested', value: 'INTERESTED', icon: 'star' },
    { label: "Can't go", value: 'NOT_GOING', icon: 'close-circle' },
  ];

  return (
    <Card className="mb-3">
      <Text className="font-semibold text-base text-text-primary-light dark:text-text-primary-dark">
        {event.title}
      </Text>
      <View className="flex-row items-center mt-2 gap-1">
        <Ionicons name="calendar-outline" size={14} color="#64748B" />
        <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
          {formatEventDate(event.startDate)}
        </Text>
      </View>
      {event.location && (
        <View className="flex-row items-center mt-1 gap-1">
          <Ionicons name="location-outline" size={14} color="#64748B" />
          <Text className="text-sm text-text-secondary-light">{event.location}</Text>
        </View>
      )}
      {event.description && (
        <Text className="text-sm text-text-secondary-light mt-2 leading-5">{event.description}</Text>
      )}
      <Text className="text-xs text-text-secondary-light mt-2">
        {event.attendeeCount ?? 0} attending
      </Text>
      <View className="flex-row gap-2 mt-3">
        {statuses.map((s) => (
          <Pressable
            key={s.value}
            onPress={() => onRsvp(event.id, s.value)}
            className={`flex-1 flex-row items-center justify-center py-2 rounded-button border ${
              event.userStatus === s.value
                ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30'
                : 'border-border-light dark:border-border-dark'
            }`}
          >
            <Ionicons
              name={s.icon}
              size={14}
              color={event.userStatus === s.value ? '#4F46E5' : '#94A3B8'}
            />
            <Text
              className={`text-xs ml-1 font-medium ${
                event.userStatus === s.value ? 'text-primary-600' : 'text-text-secondary-light'
              }`}
            >
              {s.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </Card>
  );
}
