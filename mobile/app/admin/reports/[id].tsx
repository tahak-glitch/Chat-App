import { View, Text, ScrollView, Pressable, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAdminReport, useReviewReport } from '@/hooks/useAdmin';
import { Card, Button } from '@/components/ui';

export default function AdminReportDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: report, isLoading } = useAdminReport(id);
  const review = useReviewReport();

  const handleReview = (status: 'RESOLVED' | 'DISMISSED', removeListing?: boolean) => {
    Alert.alert(
      status === 'RESOLVED' ? 'Resolve report' : 'Dismiss report',
      removeListing ? 'This will also remove the listing.' : undefined,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            review.mutate(
              { id, status, removeListing },
              { onSuccess: () => router.back() },
            );
          },
        },
      ],
    );
  };

  if (isLoading || !report) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background-light dark:bg-background-dark">
        <ActivityIndicator size="large" color="#4F46E5" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>
        <Text className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
          Report detail
        </Text>
      </View>

      <ScrollView className="p-4 gap-4">
        <Card>
          <Text className="text-xs text-text-secondary-light uppercase">{report.type}</Text>
          <Text className="text-lg font-semibold mt-1 text-text-primary-light dark:text-text-primary-dark">
            {report.reason}
          </Text>
          {report.description && (
            <Text className="text-text-secondary-light dark:text-text-secondary-dark mt-2">
              {report.description}
            </Text>
          )}
          <Text className="text-sm text-text-secondary-light mt-3">
            Reported by {report.reporter.name}
          </Text>
          <Text className="text-sm text-text-secondary-light">
            Status: {report.status.replace('_', ' ')}
          </Text>
        </Card>

        {report.reportedListing && (
          <Card>
            <Text className="font-semibold text-text-primary-light dark:text-text-primary-dark">
              {report.reportedListing.title}
            </Text>
            <Text className="text-sm text-text-secondary-light mt-1">
              Seller: {report.reportedListing.seller.name}
            </Text>
          </Card>
        )}

        {report.status === 'PENDING' && (
          <View className="gap-3 mt-2">
            <Button
              title="Resolve & remove listing"
              onPress={() => handleReview('RESOLVED', true)}
              loading={review.isPending}
              fullWidth
            />
            <Button
              title="Resolve"
              variant="outline"
              onPress={() => handleReview('RESOLVED')}
              loading={review.isPending}
              fullWidth
            />
            <Button
              title="Dismiss"
              variant="outline"
              onPress={() => handleReview('DISMISSED')}
              loading={review.isPending}
              fullWidth
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
