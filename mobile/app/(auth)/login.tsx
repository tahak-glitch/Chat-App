import { useState } from 'react';
import { View, Text, Pressable, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { SocialAuthButtons } from '@/components/auth/SocialAuthButtons';
import { SocialDivider } from '@/components/auth/SocialDivider';
import { Button, Input, ErrorBanner } from '@/components/ui';
import { useAuthActions } from '@/hooks/useAuthActions';
import { isValidEmail } from '@/utils/validation';

export default function LoginScreen() {
  const router = useRouter();
  const { login, loginWithGoogle, loginWithApple, isSubmitting, error, clearError } =
    useAuthActions();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const errors: typeof fieldErrors = {};
    if (!email.trim()) errors.email = 'Email is required';
    else if (!isValidEmail(email)) errors.email = 'Enter a valid email';
    if (!password) errors.password = 'Password is required';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async () => {
    clearError();
    if (!validate()) return;
    await login({ email: email.trim(), password });
  };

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
          <AuthHeader title="Sign in" subtitle="Your community, connected." />

          {error && <ErrorBanner message={error} onDismiss={clearError} />}

          <View className="bg-surface-light dark:bg-surface-dark rounded-card p-6 border border-border-light dark:border-border-dark">
            <Input
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={fieldErrors.email}
            />
            <Input
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              error={fieldErrors.password}
            />

            <Pressable
              onPress={() => router.push('/(auth)/forgot-password')}
              className="self-end mb-4"
            >
              <Text className="text-primary-600 font-medium text-sm">Forgot password?</Text>
            </Pressable>

            <Button title="Sign in" onPress={handleLogin} loading={isSubmitting} fullWidth />

            <SocialDivider />

            <SocialAuthButtons
              onGooglePress={() => loginWithGoogle()}
              onApplePress={() => loginWithApple()}
              onPhonePress={() => router.push('/(auth)/phone-otp')}
              loading={isSubmitting}
            />
          </View>

          <View className="mt-6 items-center">
            <Text className="text-text-secondary-light dark:text-text-secondary-dark">
              Don&apos;t have an account?{' '}
              <Link href="/(auth)/signup" asChild>
                <Pressable>
                  <Text className="text-primary-600 font-semibold">Sign up</Text>
                </Pressable>
              </Link>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
