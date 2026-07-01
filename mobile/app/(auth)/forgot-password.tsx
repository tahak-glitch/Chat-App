import { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { Button, Input, ErrorBanner, Card } from '@/components/ui';
import { useAuthActions } from '@/hooks/useAuthActions';
import { isValidEmail } from '@/utils/validation';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { resetPassword, isSubmitting, error, clearError } = useAuthActions();

  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [fieldError, setFieldError] = useState<string | undefined>();

  const handleSubmit = async () => {
    clearError();
    if (!email.trim() || !isValidEmail(email)) {
      setFieldError('Enter a valid email address');
      return;
    }
    setFieldError(undefined);

    const result = await resetPassword(email.trim());
    if (result !== null) setSent(true);
  };

  if (sent) {
    return (
      <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark px-6 justify-center">
        <Card className="items-center py-8">
          <View className="w-16 h-16 rounded-full bg-primary-50 items-center justify-center mb-4">
            <Ionicons name="mail-outline" size={32} color="#4F46E5" />
          </View>
          <Text className="text-xl font-semibold text-text-primary-light dark:text-text-primary-dark text-center">
            Check your email
          </Text>
          <Text className="text-text-secondary-light dark:text-text-secondary-dark text-center mt-2 leading-5">
            We sent a password reset link to{'\n'}
            <Text className="font-medium">{email}</Text>
          </Text>
          <View className="mt-6 w-full">
            <Button title="Back to sign in" onPress={() => router.replace('/(auth)/login')} fullWidth />
          </View>
        </Card>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6 py-8"
          keyboardShouldPersistTaps="handled"
        >
          <AuthHeader
            title="Forgot password?"
            subtitle="Enter your email and we'll send a reset link."
          />

          {error && <ErrorBanner message={error} onDismiss={clearError} />}

          <View className="bg-surface-light dark:bg-surface-dark rounded-card p-6 border border-border-light dark:border-border-dark">
            <Input
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              error={fieldError}
            />
            <Button
              title="Send reset link"
              onPress={handleSubmit}
              loading={isSubmitting}
              fullWidth
            />
            <View className="mt-4">
              <Button
                title="Back to sign in"
                variant="ghost"
                onPress={() => router.back()}
                fullWidth
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
