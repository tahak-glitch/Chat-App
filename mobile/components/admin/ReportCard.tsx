import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { AdminReport } from '@/types';

const statusColors: Record<string, string> = {
  PENDING: '#F59E0B',
  UNDER_REVIEW: '#3B82F6',
  RESOLVED: '#10B981',
  DISMISSED: '#6B7280',
};

export function ReportCard({
  report,
  onPress,
}: {
  report: AdminReport;
  onPress: () => void;
}) {
  const color = statusColors[report.status] ?? '#6B7280';

  return (
    <Pressable
      onPress={onPress}
      className="px-4 py-3 border-b border-border-light dark:border-border-dark"
    >
      <View className="flex-row items-center justify-between mb-1">
        <View className="flex-row items-center">
          <View
            className="px-2 py-0.5 rounded"
            style={{ backgroundColor: `${color}20` }}
          >
            <Text className="text-xs font-semibold" style={{ color }}>
              {report.status.replace('_', ' ')}
            </Text>
          </View>
          <Text className="ml-2 text-xs text-text-secondary-light dark:text-text-secondary-dark uppercase">
            {report.type}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
      </View>
      <Text className="font-medium text-text-primary-light dark:text-text-primary-dark">
        {report.reason}
      </Text>
      <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
        by {report.reporter.name}
        {report.reportedListing ? ` · ${report.reportedListing.title}` : ''}
      </Text>
    </Pressable>
  );
}
