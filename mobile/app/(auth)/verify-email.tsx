import { useState } from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { Button, ErrorBanner, Card } from '@/components/ui';
import { useAuthActions } from '@/hooks/useAuthActions';

export default function VerifyEmailScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const { resendVerification, isSubmitting, error, clearError } = useAuthActions();
  const [resent, setResent] = useState(false);

  const handleResend = async () => {
    clearError();
    if (!email) return;
    const result = await resendVerification(email);
    if (result !== null) setResent(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark px-6 justify-center">
      <AuthHeader title="Verify your email" />

      {error && <ErrorBanner message={error} onDismiss={clearError} />}

      <Card className="items-center py-8">
        <View className="w-16 h-16 rounded-full bg-primary-50 items-center justify-center mb-4">
          <Ionicons name="mail-unread-outline" size={32} color="#4F46E5" />
        </View>
        <Text className="text-text-secondary-light dark:text-text-secondary-dark text-center leading-5">
          We sent a verification link to{'\n'}
          <Text className="font-semibold text-text-primary-light dark:text-text-primary-dark">
            {email ?? 'your email'}
          </Text>
        </Text>
        <Text className="text-text-secondary-light dark:text-text-secondary-dark text-center mt-4 text-sm">
          Click the link in the email to activate your account, then sign in.
        </Text>

        {resent && (
          <Text className="text-success text-sm mt-4">Verification email resent!</Text>
        )}

        <View className="mt-6 w-full gap-3">
          <Button
            title="Resend email"
            variant="outline"
            onPress={handleResend}
            loading={isSubmitting}
            fullWidth
          />
          <Button
            title="Back to sign in"
            onPress={() => router.replace('/(auth)/login')}
            fullWidth
          />
        </View>
      </Card>
    </SafeAreaView>
  );
}
