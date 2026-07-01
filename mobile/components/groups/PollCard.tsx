import { View, Text, Pressable } from 'react-native';
import { Card } from '@/components/ui/Card';
import type { Poll } from '@/types';

interface PollCardProps {
  poll: Poll;
  onVote: (pollId: string, optionIds: string[]) => void;
}

export function PollCard({ poll, onVote }: PollCardProps) {
  const handleVote = (optionId: string) => {
    if (poll.hasVoted) return;
    onVote(poll.id, [optionId]);
  };

  return (
    <Card className="mb-3">
      <Text className="font-semibold text-base text-text-primary-light dark:text-text-primary-dark mb-3">
        {poll.question}
      </Text>
      {poll.options.map((option) => (
        <Pressable
          key={option.id}
          onPress={() => handleVote(option.id)}
          disabled={poll.hasVoted}
          className="mb-2"
        >
          <View className="h-10 rounded-button bg-gray-100 dark:bg-gray-800 overflow-hidden justify-center">
            {poll.hasVoted && (
              <View
                className="absolute left-0 top-0 bottom-0 bg-primary-100 dark:bg-primary-900/40"
                style={{ width: `${option.percentage ?? 0}%` }}
              />
            )}
            <View className="flex-row justify-between px-3">
              <Text className="text-sm text-text-primary-light dark:text-text-primary-dark">
                {option.text}
              </Text>
              {poll.hasVoted && (
                <Text className="text-sm text-text-secondary-light">
                  {option.percentage}% ({option.voteCount})
                </Text>
              )}
            </View>
          </View>
        </Pressable>
      ))}
      <Text className="text-xs text-text-secondary-light mt-1">
        {poll.totalVotes ?? 0} votes
      </Text>
    </Card>
  );
}
